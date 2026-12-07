import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RULER_LAYOUT_DEFAULTS,
  RULER_MOTION_DEFAULTS,
  RULER_NAV_H,
  clamp01,
  computeSectionPhase,
  easeInOutCubic,
  easeOutExpo,
  interpolateLetterPose,
  rulerMap,
} from './rulerMath';

test('clamp01 and easing curves stay bounded and monotonic', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.8), 1);
  assert.equal(clamp01(Number.NaN), 0);
  assert.equal(easeOutExpo(0), 0);
  assert.equal(easeOutExpo(1), 1);
  assert.ok(easeInOutCubic(0.75) > easeInOutCubic(0.25));
});

test('rulerMap reconciles document scroll drift against sticky nav offset', () => {
  const map = rulerMap(900, 16);
  assert.equal(map.base, RULER_NAV_H + 16);
  assert.equal(map.span, 900 - RULER_NAV_H - 32);
  assert.equal(map.drift(0), map.base);
  assert.ok(map.drift(1) < map.drift(0));
});

test('computeSectionPhase transitions from queued -> riding -> flipped as scroll advances', () => {
  const motion = RULER_MOTION_DEFAULTS;
  const thresholdY = (RULER_LAYOUT_DEFAULTS.thresholdPct / 100) * 900;

  // Far below viewport: queued horizontally at bottom
  const queued = computeSectionPhase({
    isHero: false,
    index: 2,
    scrollY: 0,
    maxScroll: 5000,
    vh: 900,
    anchor: 2400,
    bottom: 3200,
    drift: 0,
    thresholdY,
    rideLen: 120,
    yQueueLine: 860,
    heroTopY: null,
    motion,
  });
  assert.equal(queued.detachP, 0);
  assert.equal(queued.flipP, 0);

  // Mid-section on screen: detached and riding vertically on the rail
  const riding = computeSectionPhase({
    isHero: false,
    index: 2,
    scrollY: 1950,
    maxScroll: 5000,
    vh: 900,
    anchor: 2400,
    bottom: 3200,
    drift: 0,
    thresholdY,
    rideLen: 120,
    yQueueLine: 860,
    heroTopY: null,
    motion,
  });
  assert.equal(riding.detachP, 1);
  assert.equal(riding.flipP, 0);

  // Passed threshold near top: flipped horizontally into active top stack
  const stacked = computeSectionPhase({
    isHero: false,
    index: 2,
    scrollY: 2400,
    maxScroll: 5000,
    vh: 900,
    anchor: 2400,
    bottom: 3200,
    drift: 0,
    thresholdY,
    rideLen: 120,
    yQueueLine: 860,
    heroTopY: null,
    motion,
  });
  assert.equal(stacked.flipP, 1);
});

test('interpolateLetterPose bows inward along a quadratic Bezier curve from vertical to horizontal', () => {
  const from = { x: 1412, y: 400, rot: -90, scale: 0.54, alpha: 0.4 };
  const to = { x: 1320, y: 88, rot: 0, scale: 1, alpha: 1 };

  const start = interpolateLetterPose({
    from,
    to,
    progress: 0,
    letterIndex: 0,
    letterCount: 6,
    reverseStagger: true,
    stagger: 0.14,
    inwardArcPx: -28,
  });
  assert.equal(start.rot, -90);
  assert.equal(start.x, 1412);

  const mid = interpolateLetterPose({
    from,
    to,
    progress: 0.5,
    letterIndex: 5,
    letterCount: 6,
    reverseStagger: true,
    stagger: 0.14,
    inwardArcPx: -28,
  });
  assert.ok(mid.rot > -90 && mid.rot < 0);
  assert.ok(mid.x < Math.max(from.x, to.x));

  const end = interpolateLetterPose({
    from,
    to,
    progress: 1,
    letterIndex: 0,
    letterCount: 6,
    reverseStagger: true,
    stagger: 0.14,
    inwardArcPx: -28,
  });
  assert.equal(end.rot, 0);
  assert.equal(end.alpha, 1);
});
