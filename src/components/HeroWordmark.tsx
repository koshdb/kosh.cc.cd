import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { INTRO_TIMING, introClock } from '../utils/introClock';

const WORDMARK_LETTERS = ['K', 'O', 'S', 'H'] as const;

function KoshMonogram() {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="inline-block h-[0.76em] w-[0.76em] align-[-0.04em]"
    >
      <rect x="2" y="2" width="36" height="36" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M13 10V30M27.5 10L15.5 20L27.5 30"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="30.5" y="30.5" width="7.5" height="7.5" fill="var(--accent)" />
    </svg>
  );
}

export function HeroWordmark() {
  const boxRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setSettled(true);
      return;
    }

    const els = letterRefs.current.filter((el): el is HTMLSpanElement => Boolean(el));
    if (els.length !== WORDMARK_LETTERS.length) return;

    const box = boxRef.current;
    if (!box) return;

    const rects = els.map((el) => el.getBoundingClientRect());
    const baseX = rects.map((r) => r.left + r.width / 2);
    const widths = rects.map((r) => r.width);

    if (widths.some((w) => w <= 0)) {
      setSettled(true);
      return;
    }

    const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
    const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);

    const left = baseX[0] - widths[0] / 2;
    const right = baseX[els.length - 1] + widths[els.length - 1] / 2;
    const center = (left + right) / 2;
    const logoRightRest = baseX[0] + widths[0] / 2;
    const slideOffsetStart = -(right - logoRightRest) - widths[0] * 0.18;

    for (const el of els) {
      el.style.opacity = '0';
    }

    const tick = () => {
      const t = introClock.t;
      const fLogo = easeInOut(clamp01((t - INTRO_TIMING.wordAt) / INTRO_TIMING.wordDur));
      const logoCx = baseX[0] + (center - baseX[0]) * (1 - fLogo);

      els[0].style.transform = `translate3d(${(logoCx - baseX[0]).toFixed(1)}px, 0, 0)`;
      els[0].style.opacity = clamp01(t / 0.16).toFixed(3);

      const logoRightLive = logoCx + widths[0] / 2;
      const fSlide = easeOut(clamp01((t - INTRO_TIMING.wordAt) / INTRO_TIMING.wordDur));
      const slideOffset = slideOffsetStart * (1 - fSlide);

      for (let i = 1; i < els.length; i++) {
        const curLeft = baseX[i] + slideOffset - widths[i] / 2;
        els[i].style.transform = `translate3d(${slideOffset.toFixed(1)}px, 0, 0)`;
        els[i].style.opacity = '1';
        const clipL = logoRightLive - curLeft;
        els[i].style.clipPath =
          clipL > 0.5 ? `inset(-20% 0 -20% ${clipL.toFixed(1)}px)` : '';
      }

      if (fLogo >= 1 && fSlide >= 1) {
        for (const el of els) {
          el.style.transform = '';
          el.style.opacity = '1';
          el.style.clipPath = '';
        }
        setSettled(true);
        gsap.ticker.remove(tick);
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, []);

  return (
    <div
      ref={boxRef}
      className="relative flex w-full justify-center"
      style={{ containerType: 'inline-size' }}
    >
      <div
        role="img"
        aria-label="KOSH"
        className={`relative whitespace-pre font-display font-bold tracking-[-0.03em] text-[var(--ink-strong)] select-none ${
          settled ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
        style={{
          fontSize: 'clamp(2.4rem, 10.5cqw, 5.8rem)',
          lineHeight: 1,
        }}
      >
        {WORDMARK_LETTERS.map((ch, idx) => (
          <span
            key={ch + idx}
            ref={(el) => {
              letterRefs.current[idx] = el;
            }}
            aria-hidden="true"
            className={`inline-block text-center transition-transform duration-150 ease-out ${
              settled ? 'hover:-translate-y-1.5 hover:text-[var(--accent)]' : ''
            }`}
            style={{
              ...(idx === 0 ? { paddingRight: '0.11em' } : null),
              willChange: 'transform, opacity',
              textShadow: '0 4px 28px var(--hero-scrim-mid)',
            }}
          >
            {idx === 0 ? <KoshMonogram /> : ch}
          </span>
        ))}
      </div>
    </div>
  );
}
