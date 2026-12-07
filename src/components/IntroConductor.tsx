import { useEffect } from 'react';
import gsap from 'gsap';
import {
  INTRO_SEEN_KEY,
  INTRO_TIMING,
  introClock,
  introFastForward,
  resetIntroClockSettled,
} from '../utils/introClock';

/**
 * Drives the master opening sequence clock (`introClock`) synchronized across:
 * - HeroWordmark blade-unveil (`0.16s -> 0.62s`)
 * - Header navigation items & ScrollRuler tick cascade (`0.36s`)
 * - Hero headline, CTA & orbital shader shards (`0.48s - 0.52s`)
 * User scroll/pointer/key input accelerates the clock 4x smoothly (zero jump cuts).
 */
export function IntroConductor() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      resetIntroClockSettled();
      return;
    }

    let returning = false;
    try {
      returning = window.localStorage.getItem(INTRO_SEEN_KEY) === '1';
    } catch {
      // Storage disabled; run normal fast pacing
    }

    introClock.t = 0;
    introClock.done = false;
    introClock.scale = returning ? INTRO_TIMING.returnScale : 1;

    const navCells = gsap.utils.toArray<HTMLElement>('#site-nav > div > *');
    let navTl: gsap.core.Timeline | null = null;

    if (navCells.length) {
      gsap.set(navCells, { autoAlpha: 0, y: -6 });
      navTl = gsap.timeline();
      navTl.to({}, { duration: INTRO_TIMING.instrAt });
      navTl.to(navCells, {
        autoAlpha: 1,
        y: 0,
        duration: 0.34,
        stagger: 0.055,
        ease: 'power2.out',
        clearProps: 'transform,opacity,visibility',
      });
      navTl.timeScale(introClock.scale);
    }

    const onInput = () => {
      introFastForward();
      navTl?.timeScale(INTRO_TIMING.ffScale);
    };

    const removeListeners = () => {
      window.removeEventListener('wheel', onInput);
      window.removeEventListener('pointerdown', onInput);
      window.removeEventListener('keydown', onInput);
      window.removeEventListener('touchstart', onInput);
    };

    window.addEventListener('wheel', onInput, { passive: true });
    window.addEventListener('pointerdown', onInput, { passive: true });
    window.addEventListener('keydown', onInput);
    window.addEventListener('touchstart', onInput, { passive: true });

    const tick = (_time: number, deltaMs: number) => {
      introClock.t += (Math.min(deltaMs, 100) / 1000) * introClock.scale;
      if (!introClock.done && introClock.t > INTRO_TIMING.cardsAt + 1.8) {
        introClock.done = true;
        try {
          window.localStorage.setItem(INTRO_SEEN_KEY, '1');
        } catch {
          // Storage disabled
        }
        removeListeners();
      }
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      removeListeners();
      navTl?.kill();
      if (navCells.length) gsap.set(navCells, { clearProps: 'transform,opacity,visibility' });
      resetIntroClockSettled();
    };
  }, []);

  return null;
}
