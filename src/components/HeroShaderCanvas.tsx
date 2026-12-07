import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  HERO_ORBIT_RINGS,
  getHeroOrbitIconPlacements,
  type EngineId,
} from '../utils/databaseEngines';
import { createDbSpriteTexture } from '../utils/dbSpriteTextures';
import { INTRO_TIMING, introClock } from '../utils/introClock';
import { createKoshArchGeometry, sampleKoshArchPoints } from '../utils/koshArch3d';
import { detectSoftwareGl, prefersReducedMotion, scheduleAfterDraw } from '../utils/webglDetect';

const GRID_MATRIX_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Razor-sharp monochrome architectural coordinate plane + pointer illumination
const GRID_MATRIX_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uScroll;
  uniform vec2 uResolution;
  uniform vec3 uBgColor;
  uniform vec3 uGridColor;
  uniform vec3 uAccentColor;
  uniform float uIsLight;
  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 colsRows = vec2(max(8.0, floor(aspect * 10.0)), 10.0);
    vec2 gridPos = (uv + vec2(0.0, uScroll * 0.05)) * colsRows;
    vec2 cellUv = fract(gridPos);

    vec2 edge = abs(cellUv - 0.5);
    vec2 fw = max(fwidth(gridPos), vec2(0.002));
    float borderX = smoothstep(0.5 - fw.x * 1.15, 0.5, edge.x);
    float borderY = smoothstep(0.5 - fw.y * 1.15, 0.5, edge.y);
    float gridLine = max(borderX, borderY);

    float beamX = exp(-pow(fract(uv.x * 1.15 - uTime * 0.14) - 0.5, 2.0) * 110.0);
    float beamY = exp(-pow(fract(uv.y * 1.25 + uTime * 0.11) - 0.5, 2.0) * 110.0);
    float conduit = gridLine * (0.045 + 0.22 * max(beamX, beamY));

    float crossX = step(0.45, edge.x) * step(0.42, edge.y);
    float seed = hash21(floor(gridPos));
    float tickGlow = crossX * step(0.7, seed) * 0.14;

    float pointerDist = length((uv - uPointer) * vec2(aspect, 1.0));
    float pointerGlow = exp(-pointerDist * 5.4) * 0.22;

    float vertFade = smoothstep(0.0, 0.16, uv.y) * smoothstep(1.0, 0.84, uv.y);
    vec3 beamTone = mix(uGridColor, uAccentColor, max(beamX, beamY));
    vec3 delta = beamTone * conduit
      + uAccentColor * tickGlow
      + mix(uGridColor, uAccentColor, 0.45) * pointerGlow * (0.08 + gridLine * 1.45);
    delta *= vertFade;

    vec3 col = uIsLight > 0.5 ? (uBgColor - delta * 0.65) : (uBgColor + delta);
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

// Morphing 3D Engine Core vertex shader: smoothly blends between Spherical Halftone Matrix & Octahedral Storage Lattice
const MORPH_KERNEL_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uMorphMix;
  uniform float uBurst;
  uniform float uPixelRatio;
  attribute vec3 aAltPosition;
  varying float vLum;
  varying float vRim;
  varying float vAltMix;

  void main() {
    float localWave = sin(position.y * 2.2 - uTime * 1.6) * 0.5 + 0.5;
    float m = smoothstep(0.0, 1.0, clamp(uMorphMix * 0.8 + localWave * 0.2, 0.0, 1.0));
    vec3 morphed = mix(position, aAltPosition, m);

    float pulse = sin(morphed.x * 3.4 + uTime * 1.5) * cos(morphed.z * 3.4 - uTime * 1.2) * 0.028;
    vec3 displaced = morphed * (0.28 + 0.72 * uBurst) + normalize(morphed + 0.0001) * pulse;

    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vec3 surfVec = vec3(morphed.xy * 0.65, morphed.z + (morphed.z >= 0.0 ? 0.55 : -0.55));
    vec3 viewNormal = normalize(normalMatrix * normalize(surfVec + 0.0001));
    vec3 lightDir = normalize(vec3(-0.32, 0.58, 0.86));
    vec3 viewDir = normalize(-mvPos.xyz);

    float ndl = max(dot(viewNormal, lightDir), 0.0);
    float rim = pow(1.0 - max(dot(viewNormal, viewDir), 0.0), 2.1);

    vLum = 0.18 + 0.82 * pow(ndl, 1.12);
    vRim = rim;
    vAltMix = m;

    float baseSize = mix(1.5, 4.4, vLum) * uPixelRatio;
    gl_PointSize = clamp(baseSize * (4.9 / max(-mvPos.z, 1.0)), 1.3, 5.8);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const MORPH_KERNEL_FRAGMENT = /* glsl */ `
  uniform float uIsLight;
  varying float vLum;
  varying float vRim;
  varying float vAltMix;

  void main() {
    float dist = length(gl_PointCoord - 0.5);
    if (dist > 0.48) discard;
    float radial = smoothstep(0.48, 0.08, dist);

    vec3 neutralHi = uIsLight > 0.5 ? vec3(0.12, 0.16, 0.24) : vec3(1.0);
    vec3 neutralLo = uIsLight > 0.5 ? vec3(0.38, 0.44, 0.56) : vec3(0.2);
    vec3 cobalt = vec3(0.357, 0.486, 0.980);
    vec3 emerald = vec3(0.12, 0.72, 0.50);

    vec3 col = mix(neutralLo, neutralHi, vLum);
    col = mix(col, mix(cobalt, emerald, vAltMix * 0.35), vRim * 0.62);

    gl_FragColor = vec4(col, radial * smoothstep(0.1, 0.92, vLum + vRim * 0.4) * 0.78);
  }
`;

interface HeroShaderCanvasProps {
  className?: string;
}

export function HeroShaderCanvas({ className = '' }: HeroShaderCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reducedMotion = prefersReducedMotion();

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#000000');

    const camera = new THREE.PerspectiveCamera(40, width / Math.max(height, 1), 0.1, 100);
    camera.position.set(0, 0, 7.6);

    // 1. Full-viewport architectural matrix background
    const bgGeo = new THREE.PlaneGeometry(1, 1, 1, 1);
    const bgMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0.5, 0.5) },
        uScroll: { value: 0 },
        uResolution: { value: new THREE.Vector2(width, height) },
        uBgColor: { value: new THREE.Color('#000000') },
        uGridColor: { value: new THREE.Color('#94A3B8') },
        uAccentColor: { value: new THREE.Color('#5B7CFA') },
        uIsLight: { value: 0 },
      },
      vertexShader: GRID_MATRIX_VERTEX,
      fragmentShader: GRID_MATRIX_FRAGMENT,
      depthWrite: false,
    });
    const bgMesh = new THREE.Mesh(bgGeo, bgMat);
    bgMesh.position.set(0, 0, -4.5);
    scene.add(bgMesh);

    // 2. Centered Sculpted 3D Kosh Arch Kernel + Morphing Particle Manifold
    const heroAmbLight = new THREE.AmbientLight('#c7d4e8', 1.15);
    const heroKeyLight = new THREE.DirectionalLight('#ffffff', 1.85);
    heroKeyLight.position.set(3.2, 4.5, 5.2);
    const heroRimLight = new THREE.DirectionalLight('#5b7cfa', 1.45);
    heroRimLight.position.set(-3.6, -2.2, 3.0);
    scene.add(heroAmbLight, heroKeyLight, heroRimLight);

    const rigGroup = new THREE.Group();
    scene.add(rigGroup);

    const koshCoreGeo = createKoshArchGeometry({
      scale: 0.9,
      depth: 0.24,
      bevelThickness: 0.045,
      bevelSize: 0.036,
      bevelSegments: 3,
      curveSegments: 24,
    });
    const koshCoreMat = new THREE.MeshPhysicalMaterial({
      color: '#192638',
      emissive: '#101b2d',
      emissiveIntensity: 0.35,
      metalness: 0.82,
      roughness: 0.28,
      clearcoat: 0.7,
      transparent: true,
      opacity: 0.62,
    });
    const koshCoreMesh = new THREE.Mesh(koshCoreGeo, koshCoreMat);
    rigGroup.add(koshCoreMesh);

    const koshEdgesGeo = new THREE.EdgesGeometry(koshCoreGeo, 20);
    const koshEdgesMat = new THREE.LineBasicMaterial({
      color: '#8dade0',
      transparent: true,
      opacity: 0.36,
    });
    const koshEdgesMesh = new THREE.LineSegments(koshEdgesGeo, koshEdgesMat);
    koshCoreMesh.add(koshEdgesMesh);

    // Morphable 2,200-point 3D Kosh Arch <-> Faceted Octahedral Engine Lattice
    const dotCount = 2200;
    const basePos = sampleKoshArchPoints(dotCount, { scale: 1.05, depth: 0.42 });
    const altPos = new Float32Array(dotCount * 3);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < dotCount; i++) {
      const y = 1 - (i / (dotCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const sx = Math.cos(theta) * r;
      const sy = y;
      const sz = Math.sin(theta) * r;

      // Project alternate morph phase onto L1 octahedral crystal manifold
      const l1 = Math.max(0.001, Math.abs(sx) + Math.abs(sy) + Math.abs(sz));
      const tier = Math.round(sy * 5) / 5;
      const altR = 1.66;
      altPos[i * 3] = (sx / l1) * altR;
      altPos[i * 3 + 1] = THREE.MathUtils.lerp(sy / l1, tier, 0.25) * altR;
      altPos[i * 3 + 2] = (sz / l1) * altR;
    }

    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.BufferAttribute(basePos, 3));
    dotGeo.setAttribute('aAltPosition', new THREE.BufferAttribute(altPos, 3));
    const dotMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMorphMix: { value: 0 },
        uBurst: { value: 1 },
        uPixelRatio: { value: pixelRatio },
        uIsLight: { value: 0 },
      },
      vertexShader: MORPH_KERNEL_VERTEX,
      fragmentShader: MORPH_KERNEL_FRAGMENT,
      transparent: true,
      depthWrite: false,
    });
    const dotSphere = new THREE.Points(dotGeo, dotMat);
    rigGroup.add(dotSphere);

    // Outer Geodesic Wire Lattice Cage framing the Kosh Emblem
    const cageGeo = new THREE.IcosahedronGeometry(1.62, 1);
    const cageEdgesGeo = new THREE.EdgesGeometry(cageGeo);
    const cageMat = new THREE.LineBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.12,
    });
    const cageMesh = new THREE.LineSegments(cageEdgesGeo, cageMat);
    rigGroup.add(cageMesh);

    // Three Concentric Precision Topology Bus Rings with Orbiting Database Icons (Zero Circular Dots)
    const ringPoints: THREE.Vector3[] = [];
    const ringSegs = 96;
    for (let i = 0; i <= ringSegs; i++) {
      const a = (i / ringSegs) * Math.PI * 2;
      ringPoints.push(new THREE.Vector3(Math.cos(a) * 1.92, 0, Math.sin(a) * 1.92));
    }
    const ringGeo = new THREE.BufferGeometry().setFromPoints(ringPoints);

    const ringMats: THREE.LineBasicMaterial[] = [];
    const ringTiltGroups: THREE.Group[] = [];
    const ringSpinGroups: THREE.Group[] = [];

    for (const cfg of HERO_ORBIT_RINGS) {
      const tiltGroup = new THREE.Group();
      tiltGroup.scale.setScalar(cfg.scale);
      tiltGroup.rotation.set(cfg.tilt[0], cfg.tilt[1], cfg.tilt[2]);

      const spinGroup = new THREE.Group();
      const mat = new THREE.LineBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      });
      spinGroup.add(new THREE.Line(ringGeo, mat));
      tiltGroup.add(spinGroup);
      rigGroup.add(tiltGroup);

      ringMats.push(mat);
      ringTiltGroups.push(tiltGroup);
      ringSpinGroups.push(spinGroup);
    }

    const dbTextureMap = new Map<EngineId, THREE.CanvasTexture>();
    const dbSpriteMats: THREE.SpriteMaterial[] = [];
    const heroIconSprites: { sprite: THREE.Sprite; baseScale: number; phase: number }[] = [];

    for (const placement of getHeroOrbitIconPlacements()) {
      let tex = dbTextureMap.get(placement.engineId);
      if (!tex) {
        tex = createDbSpriteTexture(placement.engineId, renderer);
        dbTextureMap.set(placement.engineId, tex);
      }
      const mat = new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      const radius = HERO_ORBIT_RINGS[placement.ringIndex].radius;
      sprite.position.set(
        Math.cos(placement.angleRad) * radius,
        0,
        Math.sin(placement.angleRad) * radius,
      );
      sprite.scale.setScalar(placement.baseScale);
      ringSpinGroups[placement.ringIndex].add(sprite);

      dbSpriteMats.push(mat);
      heroIconSprites.push({
        sprite,
        baseScale: placement.baseScale,
        phase: placement.angleRad,
      });
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointerTarget = new THREE.Vector2(0.5, 0.5);
    const pointerSmooth = new THREE.Vector2(0.5, 0.5);
    let scrollNorm = 0;
    let isVisible = true;
    let isDisposed = false;
    let rafId = 0;
    let timerId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerTarget.set(
        THREE.MathUtils.clamp((e.clientX - rect.left) / rect.width, 0, 1),
        THREE.MathUtils.clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1),
      );
    };

    const handleScroll = () => {
      const maxH = Math.max(window.innerHeight, 1);
      scrollNorm = THREE.MathUtils.clamp(window.scrollY / maxH, 0, 1.5);
    };

    const handleResize = () => {
      if (!container || isDisposed) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      const aspect = width / Math.max(height, 1);

      camera.aspect = aspect;
      camera.position.z = aspect < 0.9 ? 9.0 : height < 740 ? 8.0 : 7.4;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height, false);
      bgMat.uniforms.uResolution.value.set(width, height);

      const bgDist = camera.position.z - bgMesh.position.z;
      const visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * bgDist;
      const visW = visH * aspect;
      bgMesh.scale.set(visW * 1.04, visH * 1.04, 1);

      const rigDist = camera.position.z;
      const rigVisH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * rigDist;
      const rigVisW = rigVisH * aspect;

      const sphereScale = THREE.MathUtils.clamp(Math.min(rigVisW, rigVisH) * 0.21, 0.72, 1.24);
      rigGroup.scale.setScalar(sphereScale);
      rigGroup.position.set(0, 0.04, -0.35);
    };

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

    const syncHeroTheme = () => {
      const root = document.documentElement;
      const isLight = root.dataset.scheme === 'light';
      const styles = getComputedStyle(root);
      const canvasHex = styles.getPropertyValue('--canvas').trim() || (isLight ? '#FAFAFC' : '#000000');
      const accentHex = styles.getPropertyValue('--accent').trim() || '#5B7CFA';
      bgMat.uniforms.uBgColor.value.set(canvasHex);
      bgMat.uniforms.uAccentColor.value.set(accentHex);
      bgMat.uniforms.uGridColor.value.set(isLight ? '#475569' : '#CBD5E1');
      bgMat.uniforms.uIsLight.value = isLight ? 1 : 0;
      dotMat.uniforms.uIsLight.value = isLight ? 1 : 0;
      koshCoreMat.color.set(isLight ? '#35445D' : '#192638');
      koshCoreMat.emissive.set(isLight ? '#1C2A3D' : '#101B2D');
      koshCoreMat.opacity = isLight ? 0.42 : 0.62;
      koshEdgesMat.color.set(isLight ? accentHex : '#8DADE0');
      cageMat.color.set(isLight ? '#334155' : '#FFFFFF');
      cageMat.opacity = isLight ? 0.16 : 0.12;
      if (ringMats[0]) ringMats[0].color.set(isLight ? '#475569' : '#FFFFFF');
    };
    syncHeroTheme();
    const themeObserver = new MutationObserver(syncHeroTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-site-theme', 'data-scheme'],
    });

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    handleResize();

    function renderFrame(dt: number) {
      if (!reducedMotion) {
        elapsed += dt;
      }

      pointerSmooth.x = THREE.MathUtils.damp(pointerSmooth.x, pointerTarget.x, 4.5, dt);
      pointerSmooth.y = THREE.MathUtils.damp(pointerSmooth.y, pointerTarget.y, 4.5, dt);

      const rawBurst = reducedMotion
        ? 1
        : THREE.MathUtils.clamp((introClock.t - INTRO_TIMING.cardsAt) / 0.72, 0, 1);
      const burst = 1 - Math.pow(1 - rawBurst, 3);

      bgMat.uniforms.uTime.value = elapsed;
      bgMat.uniforms.uPointer.value.copy(pointerSmooth);
      bgMat.uniforms.uScroll.value = scrollNorm;

      dotMat.uniforms.uTime.value = elapsed;
      dotMat.uniforms.uBurst.value = burst;
      dotMat.uniforms.uMorphMix.value = Math.max(0, Math.sin(elapsed * 0.38)) * 0.42;

      const targetRotY = (pointerSmooth.x - 0.5) * 0.72 + Math.sin(elapsed * 0.28) * 0.24;
      const targetRotX = (0.5 - pointerSmooth.y) * 0.38 + scrollNorm * 0.22;
      dotSphere.rotation.y = THREE.MathUtils.damp(dotSphere.rotation.y, targetRotY, 4.0, dt);
      dotSphere.rotation.x = THREE.MathUtils.damp(dotSphere.rotation.x, targetRotX, 4.0, dt);

      koshCoreMesh.rotation.y = dotSphere.rotation.y;
      koshCoreMesh.rotation.x = dotSphere.rotation.x;
      koshCoreMesh.scale.setScalar(0.38 + 0.62 * burst);

      cageMesh.rotation.y = dotSphere.rotation.y * 0.65 + elapsed * 0.06;
      cageMesh.rotation.x = dotSphere.rotation.x * 0.65;
      cageMesh.scale.setScalar(0.35 + 0.65 * burst);

      for (let r = 0; r < HERO_ORBIT_RINGS.length; r++) {
        const cfg = HERO_ORBIT_RINGS[r];
        ringSpinGroups[r].rotation.y = elapsed * cfg.speed;
        ringTiltGroups[r].scale.setScalar(cfg.scale * (0.4 + 0.6 * burst));
      }

      for (const item of heroIconSprites) {
        const pulseScale = item.baseScale * (0.94 + 0.08 * Math.sin(elapsed * 2.1 + item.phase));
        item.sprite.scale.setScalar(pulseScale);
      }

      camera.position.y = THREE.MathUtils.damp(camera.position.y, -scrollNorm * 0.42, 4.0, dt);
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
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      bgGeo.dispose();
      bgMat.dispose();
      koshCoreGeo.dispose();
      koshCoreMat.dispose();
      koshEdgesGeo.dispose();
      koshEdgesMat.dispose();
      dotGeo.dispose();
      dotMat.dispose();
      cageGeo.dispose();
      cageEdgesGeo.dispose();
      cageMat.dispose();
      ringGeo.dispose();
      ringMats.forEach((m) => m.dispose());
      dbSpriteMats.forEach((m) => m.dispose());
      dbTextureMap.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="hero-shader-canvas"
      className={`absolute inset-0 pointer-events-none ${className}`}
    />
  );
}
