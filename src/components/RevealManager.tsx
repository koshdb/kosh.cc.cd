import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { INTRO_TIMING, introClock } from '../utils/introClock';

const HIDDEN = { autoAlpha: 0, y: 16 } as const;
const SHOWN = {
  autoAlpha: 1,
  y: 0,
  duration: 0.48,
  ease: 'power3.out',
  overwrite: true,
  clearProps: 'transform,opacity,visibility',
} as const;

/**
 * Progressive-enhancement GSAP ScrollTrigger reveal choreographer modeled on ArtCraft:
 * - Hero `[data-reveal-group]` plays on the master intro `copyAt` beat (`0.52s`) so the
 *   monogram opens `KOSH` cleanly before the headline & CTAs settle.
 * - `[data-choreo]` sections draw their top hairline rule across (`scaleX: 0 -> 1`),
 *   reveal the sticky eyebrow band, and pop their corner intersection ticks.
 * - `[data-reveal]` & `[data-reveal-group]` cells reveal on `onEnter`, `onEnterBack`,
 *   and `onLeave` so programmatic anchor jumps never leave passed elements hidden.
 */
export function RevealManager() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    let heroTickerCleanup: (() => void) | null = null;

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-choreo]').forEach((sec) => {
        const rule = sec.querySelector<HTMLElement>('[data-draw-rule]');
        const ticks = sec.querySelectorAll<HTMLElement>('[data-draw-tick]');
        const eyebrow = sec.querySelector<HTMLElement>('[data-draw-eyebrow]');

        const rect = sec.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) return;

        if (rule) gsap.set(rule, { scaleX: 0 });
        if (ticks.length) gsap.set(ticks, { scale: 0, opacity: 0 });
        if (eyebrow) gsap.set(eyebrow, { autoAlpha: 0 });

        const playFrame = () => {
          const tl = gsap.timeline();
          if (rule) {
            tl.to(
              rule,
              { scaleX: 1, duration: 0.5, ease: 'power2.out', clearProps: 'transform' },
              0,
            );
          }
          if (eyebrow) {
            tl.to(
              eyebrow,
              { autoAlpha: 1, duration: 0.36, ease: 'power2.out', clearProps: 'opacity,visibility' },
              0.06,
            );
          }
          if (ticks.length) {
            tl.to(
              ticks,
              {
                scale: 1,
                opacity: 1,
                duration: 0.28,
                ease: 'power3.out',
                stagger: 0.04,
                clearProps: 'transform,opacity',
              },
              0.18,
            );
          }
        };

        ScrollTrigger.create({
          trigger: sec,
          start: 'top 96%',
          once: true,
          onEnter: playFrame,
          onEnterBack: playFrame,
          onLeave: playFrame,
        });
      });

      gsap.utils
        .toArray<HTMLElement>('[data-reveal]:not([data-reveal-group] [data-reveal])')
        .forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.96) return;
          gsap.set(el, HIDDEN);
          ScrollTrigger.create({
            trigger: el,
            start: 'top 95%',
            once: true,
            onEnter: () => gsap.to(el, SHOWN),
            onEnterBack: () => gsap.to(el, SHOWN),
            onLeave: () => gsap.to(el, SHOWN),
          });
        });

      gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
        const children = Array.from(group.querySelectorAll<HTMLElement>('[data-reveal]'));
        if (!children.length) return;

        if (group.closest('#top')) {
          if (introClock.t >= INTRO_TIMING.copyAt) return;
          gsap.set(children, HIDDEN);
          const waitTick: gsap.TickerCallback = () => {
            if (introClock.t < INTRO_TIMING.copyAt) return;
            gsap.to(children, { ...SHOWN, stagger: 0.055 });
            gsap.ticker.remove(waitTick);
          };
          gsap.ticker.add(waitTick);
          heroTickerCleanup = () => gsap.ticker.remove(waitTick);
          return;
        }

        const groupRect = group.getBoundingClientRect();
        if (groupRect.top < window.innerHeight * 0.96) return;

        gsap.set(children, HIDDEN);
        children.forEach((child) => {
          const rect = child.getBoundingClientRect();
          const delay =
            groupRect.width > 0
              ? Math.max(0, Math.min(0.14, ((rect.left - groupRect.left) / groupRect.width) * 0.14))
              : 0;
          ScrollTrigger.create({
            trigger: child,
            start: 'top 96%',
            once: true,
            onEnter: () => gsap.to(child, { ...SHOWN, delay }),
            onEnterBack: () => gsap.to(child, SHOWN),
            onLeave: () => gsap.to(child, SHOWN),
          });
        });
      });
    });

    return () => {
      heroTickerCleanup?.();
      mm.revert();
    };
  }, []);

  return null;
}
