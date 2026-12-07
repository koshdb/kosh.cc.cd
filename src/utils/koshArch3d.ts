import * as THREE from 'three';

const SVG_CENTER = 82;
const NORMALIZE_SCALE = 1 / 56;

function sx(x: number, scale = NORMALIZE_SCALE): number {
  return (x - SVG_CENTER) * scale;
}

function sy(y: number, scale = NORMALIZE_SCALE): number {
  // SVG Y grows downward; Three.js Y grows upward.
  return -(y - SVG_CENTER) * scale;
}

/**
 * Exact outer & inner closed Bézier loops of the centered Kosh Arch emblem (viewBox 164x164),
 * converted into centered Three.js 2D space (~2.57 x 2.27 units at scale = 1).
 */
export function buildKoshArchShape(scale = 1): {
  shape: THREE.Shape;
  outerPath: THREE.Path;
  innerPath: THREE.Path;
} {
  const s = NORMALIZE_SCALE * scale;

  const shape = new THREE.Shape();
  shape.moveTo(sx(47, s), sy(18.5, s));
  shape.bezierCurveTo(sx(25, s), sy(18.5, s), sx(10, s), sy(35.5, s), sx(10, s), sy(57.5, s));
  shape.bezierCurveTo(sx(10, s), sy(76.5, s), sx(23, s), sy(89.5, s), sx(40, s), sy(97.5, s));
  shape.bezierCurveTo(sx(49, s), sy(101.5, s), sx(53, s), sy(109.5, s), sx(54, s), sy(118.5, s));
  shape.bezierCurveTo(sx(56, s), sy(135.5, s), sx(66, s), sy(145.5, s), sx(82, s), sy(145.5, s));
  shape.bezierCurveTo(sx(98, s), sy(145.5, s), sx(108, s), sy(135.5, s), sx(110, s), sy(118.5, s));
  shape.bezierCurveTo(sx(111, s), sy(109.5, s), sx(115, s), sy(101.5, s), sx(124, s), sy(97.5, s));
  shape.bezierCurveTo(sx(141, s), sy(89.5, s), sx(154, s), sy(76.5, s), sx(154, s), sy(57.5, s));
  shape.bezierCurveTo(sx(154, s), sy(35.5, s), sx(139, s), sy(18.5, s), sx(117, s), sy(18.5, s));
  shape.bezierCurveTo(sx(107, s), sy(18.5, s), sx(101, s), sy(26.5, s), sx(98, s), sy(38.5, s));
  shape.bezierCurveTo(sx(94, s), sy(53.5, s), sx(89, s), sy(60.5, s), sx(82, s), sy(60.5, s));
  shape.bezierCurveTo(sx(75, s), sy(60.5, s), sx(70, s), sy(53.5, s), sx(66, s), sy(38.5, s));
  shape.bezierCurveTo(sx(63, s), sy(26.5, s), sx(57, s), sy(18.5, s), sx(47, s), sy(18.5, s));

  const hole = new THREE.Path();
  hole.moveTo(sx(47, s), sy(32.5, s));
  hole.bezierCurveTo(sx(33, s), sy(32.5, s), sx(22, s), sy(43.5, s), sx(22, s), sy(57.5, s));
  hole.bezierCurveTo(sx(22, s), sy(69.5, s), sx(30, s), sy(77.5, s), sx(45, s), sy(84.5, s));
  hole.bezierCurveTo(sx(59, s), sy(91.5, s), sx(65, s), sy(99.5, s), sx(67, s), sy(116.5, s));
  hole.bezierCurveTo(sx(68, s), sy(127.5, s), sx(73, s), sy(133.5, s), sx(82, s), sy(133.5, s));
  hole.bezierCurveTo(sx(91, s), sy(133.5, s), sx(96, s), sy(127.5, s), sx(97, s), sy(116.5, s));
  hole.bezierCurveTo(sx(99, s), sy(99.5, s), sx(105, s), sy(91.5, s), sx(119, s), sy(84.5, s));
  hole.bezierCurveTo(sx(134, s), sy(77.5, s), sx(142, s), sy(69.5, s), sx(142, s), sy(57.5, s));
  hole.bezierCurveTo(sx(142, s), sy(43.5, s), sx(131, s), sy(32.5, s), sx(117, s), sy(32.5, s));
  hole.bezierCurveTo(sx(114, s), sy(32.5, s), sx(112, s), sy(36.5, s), sx(109, s), sy(43.5, s));
  hole.bezierCurveTo(sx(103, s), sy(62.5, s), sx(94, s), sy(73.5, s), sx(82, s), sy(73.5, s));
  hole.bezierCurveTo(sx(70, s), sy(73.5, s), sx(61, s), sy(62.5, s), sx(55, s), sy(43.5, s));
  hole.bezierCurveTo(sx(52, s), sy(36.5, s), sx(50, s), sy(32.5, s), sx(47, s), sy(32.5, s));

  shape.holes.push(hole);
  return { shape, outerPath: shape, innerPath: hole };
}

export interface KoshArchGeometryOptions {
  scale?: number;
  depth?: number;
  bevelThickness?: number;
  bevelSize?: number;
  bevelSegments?: number;
  curveSegments?: number;
}

/**
 * Create a symmetrically Z-centered beveled ExtrudeGeometry of the Kosh Arch emblem.
 */
export function createKoshArchGeometry({
  scale = 1,
  depth = 0.28,
  bevelThickness = 0.055,
  bevelSize = 0.042,
  bevelSegments = 4,
  curveSegments = 28,
}: KoshArchGeometryOptions = {}): THREE.ExtrudeGeometry {
  const { shape } = buildKoshArchShape(scale);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments,
    curveSegments,
  });
  // Keep anatomical SVG (82, 82) pivot centered in X/Y and exact midpoint in Z.
  geo.translate(0, 0, -depth * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Deterministic stratified point sampler distributed across the Kosh Arch ribbon
 * (outer contour, inner hole contour, front/back chamfered faces, and wall thickness).
 */
export function sampleKoshArchPoints(
  count: number,
  { scale = 1, depth = 0.34 }: { scale?: number; depth?: number } = {},
): Float32Array {
  const out = new Float32Array(count * 3);
  if (count <= 0) return out;

  const { outerPath, innerPath } = buildKoshArchShape(scale);
  const outerCurves = outerPath.curves;
  const innerCurves = innerPath.curves;
  const segCount = Math.min(outerCurves.length, innerCurves.length);

  const halfZ = depth * 0.5;
  const goldenFrac = 0.61803398875;

  for (let i = 0; i < count; i++) {
    // Quasi-random stratified sampling across paired Bézier segments so every chord bridges cleanly
    const globalU = (i + 0.5) / count;
    const scaled = globalU * segCount;
    const segIdx = Math.min(segCount - 1, Math.floor(scaled));
    const localT = scaled - segIdx;
    const oPt = outerCurves[segIdx].getPoint(localT);
    const iPt = innerCurves[segIdx].getPoint(localT);

    const rPhase = (i * goldenFrac) % 1;
    const zPhase = (i * 0.38196601125 + 0.17) % 1;

    let w = 0.5;
    let z = 0;
    const mod = i % 5;
    if (mod === 0) {
      w = 0.96;
      z = (zPhase * 2 - 1) * halfZ;
    } else if (mod === 1) {
      w = 0.04;
      z = (zPhase * 2 - 1) * halfZ;
    } else if (mod === 2) {
      w = 0.08 + rPhase * 0.84;
      z = halfZ;
    } else if (mod === 3) {
      w = 0.08 + rPhase * 0.84;
      z = -halfZ;
    } else {
      w = 0.14 + rPhase * 0.72;
      z = (zPhase * 2 - 1) * halfZ * 0.88;
    }

    out[i * 3] = iPt.x + (oPt.x - iPt.x) * w;
    out[i * 3 + 1] = iPt.y + (oPt.y - iPt.y) * w;
    out[i * 3 + 2] = z;
  }

  return out;
}
