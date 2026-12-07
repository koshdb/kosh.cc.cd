import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ALL_ENGINE_IDS,
  computeDbOrbitalPose,
  createDbSpriteTexture,
} from '../utils/dbSpriteTextures';
import { createKoshArchGeometry, sampleKoshArchPoints } from '../utils/koshArch3d';
import type { InterpolatedPipelineState } from '../utils/pipelineState';
import {
  detectSoftwareGl,
  prefersReducedMotion,
  scheduleAfterDraw,
} from '../utils/webglDetect';

export type ShaderInspectorPreset = 'alpha-morph' | 'cad-solid' | 'wire-lattice';

const MORPH_PARTICLE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uExplode;
  uniform float uPixelRatio;

  attribute vec3 aPosHelix;
  attribute vec3 aPosCube;
  attribute vec3 aPosTorus;
  attribute vec3 aPosVault;
  attribute vec3 aRandomDir;

  varying float vEnergy;
  varying float vStageMix;
  varying float vDepth;

  vec3 sampleTopology(float m) {
    if (m <= 1.0) {
      float t = smoothstep(0.0, 1.0, m);
      return mix(aPosHelix, aPosCube, t);
    } else if (m <= 2.0) {
      float t = smoothstep(0.0, 1.0, m - 1.0);
      return mix(aPosCube, aPosTorus, t);
    } else {
      float t = smoothstep(0.0, 1.0, m - 2.0);
      return mix(aPosTorus, aPosVault, t);
    }
  }

  void main() {
    float wave = sin(uTime * 1.45 + aRandomDir.x * 6.0 + aPosCube.y * 2.2);
    vec3 basePos = sampleTopology(clamp(uMorph, 0.0, 3.0));

    // Organic harmonic turbulence during transition peaks
    float transPeak = sin(fract(uMorph) * 3.14159265);
    vec3 swirl = vec3(
      sin(basePos.y * 3.5 + uTime * 2.2),
      cos(basePos.z * 3.5 - uTime * 1.9),
      sin(basePos.x * 3.5 + uTime * 1.7)
    ) * (0.14 * transPeak);

    vec3 displaced = basePos + swirl + aRandomDir * (uExplode * (0.72 + 0.25 * wave));

    vec4 mvPosition = modelViewMatrix * vec4(displaced, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthScale = clamp(4.6 / max(-mvPosition.z, 1.2), 0.7, 3.2);
    float shimmer = 0.55 + 0.45 * sin(uTime * 2.6 + dot(aRandomDir, vec3(7.1, 11.3, 5.7)));
    gl_PointSize = clamp((1.9 + 2.5 * shimmer + transPeak * 1.4) * depthScale * uPixelRatio, 1.5, 8.2);

    vEnergy = shimmer;
    vStageMix = clamp(uMorph / 3.0, 0.0, 1.0);
    vDepth = clamp((-mvPosition.z - 2.5) / 5.5, 0.0, 1.0);
  }
`;

const MORPH_PARTICLE_FRAGMENT = /* glsl */ `
  uniform int uMode;
  uniform float uExplode;
  uniform float uIsLight;
  varying float vEnergy;
  varying float vStageMix;
  varying float vDepth;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float softAlpha = pow(1.0 - d * 2.0, uMode == 0 ? 1.55 : 0.8);

    vec3 baseNeutral = uIsLight > 0.5 ? vec3(0.10, 0.14, 0.24) : vec3(0.90);
    vec3 cobalt = vec3(0.357, 0.486, 0.980);
    vec3 emerald = vec3(0.12, 0.72, 0.50);
    vec3 amber = vec3(0.92, 0.65, 0.08);

    vec3 stageAccent = mix(cobalt, mix(amber, emerald, smoothstep(0.45, 1.0, vStageMix)), smoothstep(0.0, 0.65, vStageMix));
    vec3 color = mix(baseNeutral, stageAccent, clamp(vEnergy * 0.65 + uExplode * 0.25, 0.0, 1.0));

    float opacity = softAlpha * mix(0.92, 0.36, vDepth) * (uMode == 2 ? 0.45 : 0.95);
    gl_FragColor = vec4(color, opacity);
  }
`;

interface PipelineStageCanvasProps {
  pipelineStateRef: React.MutableRefObject<InterpolatedPipelineState>;
  shaderPreset: ShaderInspectorPreset;
  explodeAmount: number;
  autoOrbit: boolean;
  resetSignal: number;
}

const PARTICLE_COUNT = 3600;
const DB_SPRITE_CYCLES = 2;
const DB_SPRITE_COUNT = ALL_ENGINE_IDS.length * DB_SPRITE_CYCLES;

export function PipelineStageCanvas({
  pipelineStateRef,
  shaderPreset,
  explodeAmount,
  autoOrbit,
  resetSignal,
}: PipelineStageCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const presetRef = useRef<ShaderInspectorPreset>(shaderPreset);
  const explodeRef = useRef<number>(explodeAmount);
  const autoOrbitRef = useRef<boolean>(autoOrbit);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  presetRef.current = shaderPreset;
  explodeRef.current = explodeAmount;
  autoOrbitRef.current = autoOrbit;

  useEffect(() => {
    if (resetSignal === 0) return;
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(3.2, 2.0, 4.4);
      controlsRef.current.target.set(0, 0.02, 0);
      controlsRef.current.update();
    }
  }, [resetSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = prefersReducedMotion();

    let width = container.clientWidth || 720;
    let height = container.clientHeight || 500;
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020203');
    scene.fog = new THREE.FogExp2('#020203', 0.055);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / Math.max(height, 1), 0.1, 60);
    camera.position.set(3.2, 2.0, 4.4);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false; // Allow clean page scrolling without trapping wheel
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.rotateSpeed = 0.85;
    controls.target.set(0, 0.02, 0);
    controlsRef.current = controls;

    // 3-point monochrome studio lighting + cool rim
    const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
    keyLight.position.set(4.5, 6.2, 4.2);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight('#d4d4d8', '#060608', 0.95);
    scene.add(hemiLight);

    const rimLight = new THREE.PointLight('#5b7cfa', 4.2, 14);
    rimLight.position.set(-3.4, 1.5, -2.5);
    scene.add(rimLight);

    // Master Root Group (Zero floor base plane for pure spatial floating morph!)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 2. 3,600-Point Multi-Topology Alpha Morph Cloud (4 Distinct Engine Geometries)
    const aPosHelix = new Float32Array(PARTICLE_COUNT * 3);
    const aPosCube = new Float32Array(PARTICLE_COUNT * 3);
    const aPosTorus = new Float32Array(PARTICLE_COUNT * 3);
    const aPosVault = new Float32Array(PARTICLE_COUNT * 3);
    const aRandomDir = new Float32Array(PARTICLE_COUNT * 3);

    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const cubeSide = 15;
    const archVaultPts = sampleKoshArchPoints(PARTICLE_COUNT, { scale: 1.08, depth: 0.48 });

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const t = i / PARTICLE_COUNT;

      // Topology 0: Dual-Strand AST Helical Lattice
      const strand = i % 3;
      const helixA = t * Math.PI * 10 + (strand * Math.PI * 2) / 3;
      const helixY = (t - 0.5) * 2.75;
      const helixR = 0.85 + Math.sin(t * Math.PI) * 0.42;
      aPosHelix[i * 3] = Math.cos(helixA) * helixR;
      aPosHelix[i * 3 + 1] = helixY;
      aPosHelix[i * 3 + 2] = Math.sin(helixA) * helixR;

      // Topology 1: Columnar Vectorized Matrix Cube
      const idx = i % (cubeSide * cubeSide * cubeSide);
      const cx = (idx % cubeSide) / (cubeSide - 1) - 0.5;
      const cy = Math.floor(idx / cubeSide) % cubeSide / (cubeSide - 1) - 0.5;
      const cz = Math.floor(idx / (cubeSide * cubeSide)) / (cubeSide - 1) - 0.5;
      aPosCube[i * 3] = cx * 2.15;
      aPosCube[i * 3 + 1] = cy * 2.15;
      aPosCube[i * 3 + 2] = cz * 2.15;

      // Topology 2: Parametric (2,3) Trefoil Torus-Knot Stream
      const u = t * Math.PI * 2 * 2;
      const p = 2;
      const q = 3;
      const tubeAngle = (i % 18) * ((Math.PI * 2) / 18);
      const majorR = 0.96 + 0.36 * Math.cos(q * u);
      const knotX = majorR * Math.cos(p * u);
      const knotY = 0.44 * Math.sin(q * u);
      const knotZ = majorR * Math.sin(p * u);
      const minorR = 0.24;
      aPosTorus[i * 3] = knotX + minorR * Math.cos(tubeAngle) * Math.cos(p * u);
      aPosTorus[i * 3 + 1] = knotY + minorR * Math.sin(tubeAngle);
      aPosTorus[i * 3 + 2] = knotZ + minorR * Math.cos(tubeAngle) * Math.sin(p * u);

      // Topology 3: 3D Kosh Arch Vault Emblem + Radial Explosion Vector
      aPosVault[i * 3] = archVaultPts[i * 3];
      aPosVault[i * 3 + 1] = archVaultPts[i * 3 + 1];
      aPosVault[i * 3 + 2] = archVaultPts[i * 3 + 2];

      const fy = 1 - (i / (PARTICLE_COUNT - 1)) * 2;
      const fr = Math.sqrt(Math.max(0, 1 - fy * fy));
      const fTheta = goldenAngle * i;
      const sx = Math.cos(fTheta) * fr;
      const sz = Math.sin(fTheta) * fr;

      // Normalized deterministic outward explosion vector
      const len = Math.max(0.001, Math.hypot(sx, fy, sz));
      aRandomDir[i * 3] = sx / len;
      aRandomDir[i * 3 + 1] = fy / len;
      aRandomDir[i * 3 + 2] = sz / len;
    }

    const cloudGeo = new THREE.BufferGeometry();
    cloudGeo.setAttribute('position', new THREE.BufferAttribute(aPosHelix.slice(), 3));
    cloudGeo.setAttribute('aPosHelix', new THREE.BufferAttribute(aPosHelix, 3));
    cloudGeo.setAttribute('aPosCube', new THREE.BufferAttribute(aPosCube, 3));
    cloudGeo.setAttribute('aPosTorus', new THREE.BufferAttribute(aPosTorus, 3));
    cloudGeo.setAttribute('aPosVault', new THREE.BufferAttribute(aPosVault, 3));
    cloudGeo.setAttribute('aRandomDir', new THREE.BufferAttribute(aRandomDir, 3));

    const cloudMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 0 },
        uExplode: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uMode: { value: 0 },
        uIsLight: { value: 0 },
      },
      vertexShader: MORPH_PARTICLE_VERTEX,
      fragmentShader: MORPH_PARTICLE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const morphCloud = new THREE.Points(cloudGeo, cloudMat);
    rootGroup.add(morphCloud);

    // 3. Sculpted CAD 3D Kosh Arch Metallic Core + Bevel Wireframe + Gimbal Rings
    const coreGroup = new THREE.Group();
    rootGroup.add(coreGroup);

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: '#dce6f2',
      emissive: '#162438',
      emissiveIntensity: 0.24,
      metalness: 0.9,
      roughness: 0.18,
      clearcoat: 0.85,
      flatShading: false,
    });
    const coreGeo = createKoshArchGeometry({
      scale: 0.68,
      depth: 0.24,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 4,
      curveSegments: 28,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    const coreEdgesGeo = new THREE.EdgesGeometry(coreGeo, 20);
    const coreEdgesMat = new THREE.LineBasicMaterial({
      color: '#8dade0',
      transparent: true,
      opacity: 0.45,
    });
    const coreEdges = new THREE.LineSegments(coreEdgesGeo, coreEdgesMat);
    coreGroup.add(coreEdges);

    const outerCageGeo = new THREE.IcosahedronGeometry(1.56, 1);
    const outerCageEdges = new THREE.EdgesGeometry(outerCageGeo);
    const outerCageMat = new THREE.LineBasicMaterial({
      color: '#5b7cfa',
      transparent: true,
      opacity: 0.42,
    });
    const outerCage = new THREE.LineSegments(outerCageEdges, outerCageMat);
    rootGroup.add(outerCage);

    // Flowing Database Engine Sprites orbiting alongside the morphing particles (zero square geometry)
    const dbTextures = ALL_ENGINE_IDS.map((id) => createDbSpriteTexture(id, renderer));
    const dbSpriteMats = dbTextures.map(
      (map) =>
        new THREE.SpriteMaterial({
          map,
          transparent: true,
          opacity: 0.94,
          depthWrite: false,
        }),
    );
    const dbSprites: THREE.Sprite[] = [];
    for (let i = 0; i < DB_SPRITE_COUNT; i++) {
      const mat = dbSpriteMats[i % ALL_ENGINE_IDS.length];
      const sprite = new THREE.Sprite(mat);
      rootGroup.add(sprite);
      dbSprites.push(sprite);
    }

    // Two Calibrated Precision Gimbal Torus Rings
    const gimbalGeo = new THREE.TorusGeometry(1.78, 0.012, 8, 96);
    const gimbalMatWhite = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.28,
    });
    const gimbalMatCobalt = new THREE.MeshBasicMaterial({
      color: '#5b7cfa',
      transparent: true,
      opacity: 0.55,
    });
    const gimbalA = new THREE.Mesh(gimbalGeo, gimbalMatWhite);
    const gimbalB = new THREE.Mesh(gimbalGeo, gimbalMatCobalt);
    gimbalB.scale.setScalar(1.08);
    rootGroup.add(gimbalA, gimbalB);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const syncStageTheme = () => {
      const root = document.documentElement;
      const isLight = root.dataset.scheme === 'light';
      const styles = getComputedStyle(root);
      const canvasHex = styles.getPropertyValue('--canvas').trim() || (isLight ? '#FAFAFC' : '#020203');
      const accentHex = styles.getPropertyValue('--accent').trim() || '#5B7CFA';
      scene.background = new THREE.Color(canvasHex);
      scene.fog = new THREE.FogExp2(canvasHex, 0.055);
      cloudMat.uniforms.uIsLight.value = isLight ? 1 : 0;
      cloudMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending;
      cloudMat.needsUpdate = true;
      coreMat.color.set(isLight ? '#24344D' : '#DCE6F2');
      coreMat.emissive.set(isLight ? '#101A28' : '#162438');
      coreEdgesMat.color.set(isLight ? accentHex : '#8DADE0');
      outerCageMat.color.set(accentHex);
      gimbalMatWhite.color.set(isLight ? '#475569' : '#FFFFFF');
      gimbalMatCobalt.color.set(accentHex);
    };
    syncStageTheme();
    const themeObserver = new MutationObserver(syncStageTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-site-theme', 'data-scheme'],
    });

    // Pre-allocated state helpers (Zero GC in tick loop)
    let smoothMorph = 0;
    let smoothExplode = 0;
    let elapsed = 0;
    let lastTime = performance.now();
    let isVisible = true;
    let isDisposed = false;
    let rafId = 0;
    let timerId = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        const nextVisible = Boolean(entries[0]?.isIntersecting);
        if (nextVisible && !isVisible && !isDisposed) {
          isVisible = true;
          lastTime = performance.now();
          scheduleNext();
        } else {
          isVisible = nextVisible;
        }
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    const handleResize = () => {
      if (!container || isDisposed) return;
      width = container.clientWidth || 720;
      height = container.clientHeight || 500;
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    function renderFrame(dt: number) {
      if (!reducedMotion) {
        elapsed += dt;
      }

      const targetState = pipelineStateRef.current;
      smoothMorph = THREE.MathUtils.damp(smoothMorph, targetState.morph, 6.2, dt);
      smoothExplode = THREE.MathUtils.damp(smoothExplode, explodeRef.current, 6.5, dt);

      const modeIndex =
        presetRef.current === 'alpha-morph' ? 0 : presetRef.current === 'cad-solid' ? 1 : 2;

      cloudMat.uniforms.uTime.value = elapsed;
      cloudMat.uniforms.uMorph.value = smoothMorph;
      cloudMat.uniforms.uExplode.value = smoothExplode;
      cloudMat.uniforms.uMode.value = modeIndex;

      // Adapt 3D Kosh Emblem CAD solid core & chamfered wireframe to selected render mode
      coreMesh.visible = modeIndex !== 2;
      coreGroup.scale.setScalar(0.86 + 0.14 * Math.sin(smoothMorph * 1.4) + smoothExplode * 0.14);
      coreGroup.rotation.y = Math.sin(elapsed * 0.35 + smoothMorph * 0.7) * 0.48 + smoothMorph * 0.55;
      coreGroup.rotation.x = Math.sin(elapsed * 0.22) * 0.16 + smoothMorph * 0.2;
      coreEdgesMat.opacity = modeIndex === 2 ? 0.92 : modeIndex === 1 ? 0.52 : 0.28;

      outerCageMat.opacity = modeIndex === 2 ? 0.8 : modeIndex === 1 ? 0.56 : 0.32;
      outerCage.rotation.y = -elapsed * 0.12 - smoothMorph * 0.5;
      outerCage.rotation.z = smoothMorph * 0.42;
      outerCage.scale.setScalar(1 + smoothExplode * 0.35);

      gimbalA.rotation.set(0.45 + smoothMorph * 0.38, elapsed * 0.18, 0.2);
      gimbalB.rotation.set(-0.6 + smoothMorph * 0.52, -elapsed * 0.24, 0.85);

      // Flow 16 database icon sprites cleanly with the morphing particles
      const spriteSizeMult = modeIndex === 1 ? 1.12 : modeIndex === 0 ? 1.0 : 0.88;
      for (let i = 0; i < DB_SPRITE_COUNT; i++) {
        const pose = computeDbOrbitalPose({
          index: i,
          total: DB_SPRITE_COUNT,
          elapsed,
          morph: smoothMorph,
          explode: smoothExplode,
        });
        const sprite = dbSprites[i];
        sprite.position.set(pose.x, pose.y, pose.z);
        const s = pose.scale * spriteSizeMult;
        sprite.scale.set(s, s, 1);
      }

      controls.autoRotate = autoOrbitRef.current && !isSoftwareGl && !reducedMotion;
      controls.autoRotateSpeed = 1.05;
      controls.update();

      renderer.render(scene, camera);
    }

    function scheduleNext() {
      if (isDisposed || !isVisible) return;
      if (isSoftwareGl) {
        scheduleAfterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function tick() {
      if (isDisposed || !isVisible) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      renderFrame(dt);
      if (!reducedMotion) {
        scheduleNext();
      }
    }

    renderFrame(0.016);
    if (!reducedMotion) {
      scheduleNext();
    }

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      observer.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      envTarget.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      coreEdgesGeo.dispose();
      coreEdgesMat.dispose();
      outerCageGeo.dispose();
      outerCageEdges.dispose();
      outerCageMat.dispose();
      dbSpriteMats.forEach((m) => m.dispose());
      dbTextures.forEach((t) => t.dispose());
      gimbalGeo.dispose();
      gimbalMatWhite.dispose();
      gimbalMatCobalt.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [pipelineStateRef]);

  return (
    <div
      ref={mountRef}
      data-testid="pipeline-shader-canvas"
      className="w-full h-full min-h-[360px] sm:min-h-[400px] lg:min-h-[420px] cursor-grab active:cursor-grabbing"
    />
  );
}
