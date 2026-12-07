/**
 * Master opening-sequence clock modeled on ArtCraft's `intro.ts`, tuned crisp and
 * snappy (~40% faster) so the site feels immediate and playful on load:
 * - Logo monogram lands centered (0.00s -> 0.16s)
 * - Blade-unveil wordmark slides E-S-T-R-E-L out behind monogram (0.16s -> 0.62s)
 * - Instrument assembles: navbar cells + right-edge scroll ruler ticks (0.36s)
 * - Copy stack + CTAs reveal & shader orbital shards burst outward (0.50s)
 * - Any scroll/pointer/key input accelerates playback 4x cleanly (never jump-cuts).
 */

export const INTRO_TIMING = {
  wordAt: 0.16,
  wordDur: 0.46,
  instrAt: 0.36,
  copyAt: 0.52,
  cardsAt: 0.48,
  ffScale: 4,
  returnScale: 1.6,
} as const;

export const INTRO_SEEN_KEY = 'kosh-intro-seen';

export const introClock = {
  t: 0,
  scale: 1,
  done: false,
};

const fastCbs = new Set<() => void>();

export function onIntroFast(cb: () => void): () => void {
  fastCbs.add(cb);
  return () => {
    fastCbs.delete(cb);
  };
}

export function introFastForward(): void {
  if (introClock.done || introClock.scale >= INTRO_TIMING.ffScale) return;
  introClock.scale = INTRO_TIMING.ffScale;
  fastCbs.forEach((cb) => cb());
}

export function resetIntroClockSettled(): void {
  introClock.t = 999;
  introClock.done = true;
}
