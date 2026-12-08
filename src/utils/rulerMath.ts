export const RULER_NAV_H = 48;

export type RulerMode = 'full' | 'static';
export type RulerSide = 'left' | 'right';

export interface MeasuredSection {
  id: string;
  label: string;
  index: number;
  anchor: number;
  bottom: number;
  isHero: boolean;
}

export interface WordMetrics {
  adv: number[];
  cum: number[];
  total: number;
}

export interface LetterPose {
  x: number;
  y: number;
  rot: number;
  scale: number;
  alpha: number;
}

export interface RulerLayoutConfig {
  railW: number;
  edgePad: number;
  minorPct: number;
  labelPct: number;
  thresholdPct: number;
  headingPx: number;
  ridingPx: number;
  queuePx: number;
  topPad: number;
  currentGap: number;
  queueSlot: number;
  queuePad: number;
  textPad: number;
}

export interface RulerMotionConfig {
  flipZone: number;
  detachZone: number;
  stagger: number;
  arc: number;
  heroLead: number;
  heroZone: number;
}

export const RULER_LAYOUT_DEFAULTS: RulerLayoutConfig = {
  railW: 44,
  edgePad: 16,
  minorPct: 1,
  labelPct: 5,
  thresholdPct: 15,
  headingPx: 16,
  ridingPx: 13,
  queuePx: 11,
  topPad: 22,
  currentGap: 18,
  queueSlot: 16,
  queuePad: 24,
  textPad: 2,
};

export const RULER_MOTION_DEFAULTS: RulerMotionConfig = {
  flipZone: 180,
  detachZone: 180,
  stagger: 0.055,
  arc: 14,
  heroLead: 120,
  heroZone: 240,
};

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function easeOutExpo(t: number): number {
  const c = clamp01(t);
  return c >= 1 ? 1 : 1 - Math.pow(2, -10 * c);
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function rulerMap(vh: number, pad: number) {
  const base = RULER_NAV_H + pad;
  return {
    base,
    span: Math.max(1, vh - RULER_NAV_H - 2 * pad),
    drift: (p: number) => base - clamp01(p) * (RULER_NAV_H + 2 * pad),
  };
}

/**
 * Computes flip (riding -> top stack) and detach (bottom queue -> riding) progress
 * in [0, 1] for a given section anchor relative to the viewport flip threshold.
 */
export function computeSectionPhase(params: {
  isHero: boolean;
  index: number;
  scrollY: number;
  maxScroll: number;
  vh: number;
  anchor: number;
  bottom: number;
  drift: number;
  thresholdY: number;
  rideLen: number;
  yQueueLine: number;
  heroTopY: number | null;
  motion: RulerMotionConfig;
}): {
  v: number;
  flipP: number;
  detachP: number;
  endFlipStart: number;
  endFlipEnd: number;
} {
  const {
    isHero,
    index,
    scrollY,
    maxScroll,
    vh,
    anchor,
    bottom,
    drift,
    thresholdY,
    rideLen,
    yQueueLine,
    heroTopY,
    motion,
  } = params;

  const v = anchor - scrollY + drift;
  let flipP = 0;
  let detachP = 0;

  if (index === 0 && !isHero) {
    return { v, flipP: 1, detachP: 1, endFlipStart: 0, endFlipEnd: 0 };
  }

  if (isHero) {
    const startAt = RULER_NAV_H + motion.heroLead;
    const rawFlip = heroTopY !== null ? clamp01((startAt - heroTopY) / Math.max(1, motion.heroZone)) : 0;
    const endStart = Math.max(0, maxScroll - motion.flipZone);
    const endFlip = clamp01((scrollY - endStart) / Math.max(1, motion.flipZone));
    flipP = Math.max(rawFlip, endFlip);
    detachP = 1;
    return { v, flipP, detachP, endFlipStart: endStart, endFlipEnd: maxScroll };
  }

  // Flip progress at the top threshold vs forced end-of-page flip for lower sections
  const topFlip = clamp01((thresholdY + motion.flipZone - v) / Math.max(1, motion.flipZone));
  const sectionBot = bottom - scrollY + drift;
  const endReach = thresholdY - (sectionBot - rideLen) <= 0;
  const endStart = Math.max(0, maxScroll - motion.flipZone);
  const endFlip = endReach ? clamp01((scrollY - endStart) / Math.max(1, motion.flipZone)) : 0;
  flipP = Math.max(topFlip, endFlip);

  // Detach starts strictly once the section reaches yQueueLine so below-the-fold labels
  // stay cleanly flat inside the bottom queue and never freeze mid-curve at scroll rest.
  const detachStart = yQueueLine;
  detachP = clamp01((detachStart - v) / Math.max(1, motion.detachZone));

  return { v, flipP, detachP, endFlipStart: endStart, endFlipEnd: maxScroll };
}

/**
 * Computes an individual letter's position along an inward-bowed quadratic arc
 * between two homes (e.g., vertical riding <-> horizontal header/queue).
 */
export function interpolateLetterPose(params: {
  from: LetterPose;
  to: LetterPose;
  progress: number;
  letterIndex: number;
  letterCount: number;
  reverseStagger: boolean;
  stagger: number;
  inwardArcPx: number;
}): LetterPose {
  const { from, to, progress, letterIndex, letterCount, reverseStagger, stagger, inwardArcPx } =
    params;
  const span = 1 + Math.max(0, letterCount - 1) * stagger;
  const si = reverseStagger ? letterCount - 1 - letterIndex : letterIndex;
  const pi = clamp01(progress * span - si * stagger);
  const e = easeInOutCubic(pi);
  const u = 1 - e;

  const cx = (from.x + to.x) / 2 + inwardArcPx;
  const cy = (from.y + to.y) / 2;

  return {
    x: u * u * from.x + 2 * u * e * cx + e * e * to.x,
    y: u * u * from.y + 2 * u * e * cy + e * e * to.y,
    rot: from.rot + (to.rot - from.rot) * e,
    scale: from.scale + (to.scale - from.scale) * e,
    alpha: from.alpha + (to.alpha - from.alpha) * e,
  };
}
