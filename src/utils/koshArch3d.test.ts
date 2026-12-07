import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildKoshArchShape,
  createKoshArchGeometry,
  sampleKoshArchPoints,
} from './koshArch3d.ts';

test('buildKoshArchShape includes outer contour and inner cutout hole', () => {
  const { shape } = buildKoshArchShape(1);
  assert.equal(shape.holes.length, 1);
  const outerPts = shape.getPoints(16);
  const holePts = shape.holes[0].getPoints(16);
  assert.ok(outerPts.length > 50);
  assert.ok(holePts.length > 50);
});

test('createKoshArchGeometry builds valid Z-centered beveled mesh geometry', () => {
  const geo = createKoshArchGeometry({ scale: 0.9, depth: 0.28 });
  geo.computeBoundingBox();
  const box = geo.boundingBox!;
  assert.ok(geo.attributes.position.count > 500);
  // Symmetric X and Z around 0
  assert.ok(Math.abs(box.min.x + box.max.x) < 1e-4);
  assert.ok(Math.abs(box.min.z + box.max.z) < 1e-4);
  assert.ok(box.max.x - box.min.x > 1.8);
  geo.dispose();
});

test('sampleKoshArchPoints yields finite symmetric particle coordinates across depth', () => {
  const pts = sampleKoshArchPoints(2200, { scale: 1.05, depth: 0.36 });
  assert.equal(pts.length, 2200 * 3);
  let sumX = 0;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < 2200; i++) {
    const x = pts[i * 3];
    const y = pts[i * 3 + 1];
    const z = pts[i * 3 + 2];
    assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z));
    sumX += x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  assert.ok(Math.abs(sumX / 2200) < 0.02);
  assert.ok(maxZ - minZ > 0.3);
});
