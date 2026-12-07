import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { INTRO_TIMING, introClock } from '../../utils/introClock';
import {
  RULER_LAYOUT_DEFAULTS,
  RULER_NAV_H,
  clamp01,
  rulerMap,
  type MeasuredSection,
  type RulerMode,
} from '../../utils/rulerMath';
import { HeadingFlow, rulerOccupancyState, rulerZoomState } from './HeadingFlow';

interface ScrollRulerProps {
  onJumpToSection: (sectionId: string) => void;
  onScrubPercent?: (pct: number) => void;
}

export function ScrollRuler({ onJumpToSection, onScrubPercent }: ScrollRulerProps) {
  const [mode, setMode] = useState<RulerMode | null>(null);
  const [geom, setGeom] = useState({ docH: 0, vh: 0, vw: 0 });
  const [sections, setSections] = useState<MeasuredSection[]>([]);

  const railRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const needleRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const bracketRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tickRowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const digitRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const fs = useRef({
    vel: 0,
    lastY: 0,
    prevDigits: [-1, -1, -1],
    prevPct: -1,
    readoutAbove: false,
    geom: { docH: 0, vh: 0, vw: 0 },
    zoomIntent: false,
    zoomTimer: 0,
    zoomWrote: false,
    ghostActive: false,
    ghostY: 0,
    dragStartY: 0,
    dragMoved: 0,
  });
  fs.current.geom = geom;

  // Desktop capability gate (1280px+ ensures the 56px rail sits completely outside the 1280px container!)
  // Falls back cleanly on smaller viewports / coarse touch devices so content never gets crowded.
  useEffect(() => {
    const mobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const fineMq = window.matchMedia('(pointer: fine) and (hover: hover) and (min-width: 1440px)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: no-preference)');

    const apply = () => {
      setMode(!mobileUa && fineMq.matches ? (motionMq.matches ? 'full' : 'static') : null);
    };
    apply();
    fineMq.addEventListener('change', apply);
    motionMq.addEventListener('change', apply);
    return () => {
      fineMq.removeEventListener('change', apply);
      motionMq.removeEventListener('change', apply);
    };
  }, []);

  useEffect(() => {
    const st = fs.current;
    return () => {
      window.clearTimeout(st.zoomTimer);
      rulerZoomState.target = 0;
      rulerZoomState.p = 0;
      rulerZoomState.dragging = false;
    };
  }, []);

  const layout = RULER_LAYOUT_DEFAULTS;
  const railW = layout.railW;

  useEffect(() => {
    if (!mode) return;
    const root = document.documentElement;
    root.dataset.ruler = mode === 'full' ? 'on' : 'static';

    let anim: gsap.core.Tween | null = null;
    if (mode === 'full' && railRef.current && !introClock.done && introClock.t < INTRO_TIMING.instrAt + 0.3) {
      const delay = Math.max(0, (INTRO_TIMING.instrAt - introClock.t) / Math.max(1, introClock.scale));
      anim = gsap.fromTo(
        railRef.current,
        { opacity: 0, x: 18 },
        {
          opacity: 1,
          x: 0,
          duration: 0.42,
          delay,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
      );
    }

    return () => {
      anim?.kill();
      delete root.dataset.ruler;
    };
  }, [mode]);

  useEffect(() => {
    if (!mode) return;
    const measure = () => {
      const next = {
        docH: document.documentElement.scrollHeight,
        vh: window.innerHeight,
        vw: window.innerWidth,
      };
      setGeom((prev) =>
        prev.docH === next.docH && prev.vh === next.vh && prev.vw === next.vw ? prev : next,
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [mode]);

  useEffect(() => {
    if (!mode || !geom.docH) return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-section][data-label]'));
    const out: MeasuredSection[] = nodes.map((el, idx) => {
      const rect = el.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const bottom = rect.bottom + window.scrollY;
      const isHero = el.dataset.heroSection === 'true';
      return {
        id: el.id || el.dataset.section || `section-${idx}`,
        label: el.dataset.label || '',
        index: idx,
        anchor: isHero ? Math.max(0, bottom - 260) : top,
        bottom,
        isHero,
      };
    });
    setSections(out);
  }, [mode, geom]);

  const ticks = useMemo(() => {
    if (!mode || !geom.docH) return [];
    const out: { pct: number; docY: number; major: boolean; alpha: number }[] = [];
    for (let p = 0; p <= 100 + 1e-6; p += layout.minorPct) {
      const pct = Math.round(p * 100) / 100;
      const major = Math.abs(pct % layout.labelPct) < 1e-6;
      out.push({
        pct,
        docY: (pct / 100) * geom.docH,
        major,
        alpha: major ? 0.72 : 0.28,
      });
    }
    lineRefs.current.length = out.length;
    tickRowRefs.current.length = out.length;
    labelRefs.current.length = out.length;
    return out;
  }, [mode, geom.docH, layout.minorPct, layout.labelPct]);

  useEffect(() => {
    if (!mode || !geom.docH) return;
    const full = mode === 'full';

    const tick = (_time: number, deltaMs: number) => {
      const st = fs.current;
      const { docH, vh } = st.geom;
      if (!vh) return;
      const dt = Math.min(deltaMs / 1000, 0.1) || 0.016;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, docH - vh);
      const progress = clamp01(scrollY / maxScroll);

      const raw = (scrollY - st.lastY) / dt;
      st.lastY = scrollY;
      st.vel += (raw - st.vel) * (1 - Math.exp(-6 * dt));

      const map = rulerMap(vh, layout.edgePad);
      const drift = map.drift(progress);

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(0, ${(-scrollY + drift).toFixed(1)}px, 0)`;
      }

      const ny = map.base + progress * map.span;
      if (needleRef.current) {
        needleRef.current.style.transform = `translate3d(0, ${ny.toFixed(1)}px, 0)`;
        needleRef.current.style.opacity = String(clamp01(progress / 0.015));
      }

      const above = ny > vh - 26;
      if (readoutRef.current && above !== st.readoutAbove) {
        st.readoutAbove = above;
        readoutRef.current.style.top = above ? '-14px' : '4px';
      }

      const pct = Math.round(progress * 100);
      if (pct !== st.prevPct) {
        st.prevPct = pct;
        railRef.current?.setAttribute('aria-valuenow', String(pct));
        const str = String(pct).padStart(3, '0');
        for (let c = 0; c < 3; c++) {
          const d = str.charCodeAt(c) - 48;
          if (d !== st.prevDigits[c]) {
            st.prevDigits[c] = d;
            const col = digitRefs.current[c];
            if (col) col.style.transform = `translateY(${-d}em)`;
          }
        }
      }

      if (full) {
        rulerZoomState.target = st.zoomIntent || rulerZoomState.dragging ? 1 : 0;
        rulerZoomState.p += (rulerZoomState.target - rulerZoomState.p) * (1 - Math.exp(-10 * dt));
        if (rulerZoomState.target === 0 && rulerZoomState.p < 0.0005) rulerZoomState.p = 0;
        if (rulerZoomState.target === 1 && rulerZoomState.p > 0.9995) rulerZoomState.p = 1;
      }
      const z = full ? rulerZoomState.p : 0;

      if (bracketRef.current) {
        bracketRef.current.style.transform = `translate3d(0, ${(map.base + (scrollY / docH) * map.span).toFixed(1)}px, 0)`;
        bracketRef.current.style.height = `${((vh / docH) * map.span).toFixed(1)}px`;
        bracketRef.current.style.opacity = String(z);
      }

      if (ghostRef.current) {
        if (st.ghostActive) {
          ghostRef.current.style.transform = `translate3d(0, ${st.ghostY.toFixed(1)}px, 0)`;
          ghostRef.current.style.opacity = String(0.25 + 0.75 * z);
        } else {
          ghostRef.current.style.opacity = '0';
        }
      }

      if (full && ticks.length) {
        const needleDocY = progress * docH;
        const velNorm = clamp01(Math.abs(st.vel) / 3000);
        const writeZoom = z > 0 || st.zoomWrote;
        const spans = rulerOccupancyState.spans;

        for (let i = 0; i < ticks.length; i++) {
          const liveY = ticks[i].docY - scrollY + drift;
          const compactY = map.base + (ticks[i].pct / 100) * map.span;

          if (writeZoom) {
            const row = tickRowRefs.current[i];
            if (row) {
              row.style.transform =
                z > 0 ? `translate3d(0, ${(z * (compactY - liveY)).toFixed(1)}px, 0)` : '';
            }
          }

          const lab = labelRefs.current[i];
          if (lab) {
            const y = liveY + z * (compactY - liveY);
            let fade = 1;
            if (z < 1) {
              for (const spn of spans) {
                const d = y < spn.top ? spn.top - y : y > spn.bottom ? y - spn.bottom : 0;
                if (d < 22) {
                  const f = 1 - spn.k * (1 - d / 22);
                  if (f < fade) fade = f;
                }
              }
            }
            lab.style.opacity = String(0.55 * (1 - (1 - fade) * (1 - z)));
          }

          const line = lineRefs.current[i];
          if (line) {
            const dist = Math.abs(ticks[i].docY - needleDocY);
            const falloff = clamp01(1 - dist / 180);
            const stretch = 1 + velNorm * 0.65 * falloff * falloff * (1 - z);
            line.style.transform = `scaleX(${stretch.toFixed(3)})`;
            line.style.opacity = String(ticks[i].alpha);
          }
        }
        st.zoomWrote = z > 0;
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [mode, geom.docH, ticks, layout.edgePad]);

  const scheduleZoom = (want: boolean) => {
    const st = fs.current;
    window.clearTimeout(st.zoomTimer);
    st.zoomTimer = window.setTimeout(() => {
      st.zoomIntent = want;
    }, want ? 140 : 150);
  };

  const clientYToProgress = (clientY: number) => {
    const map = rulerMap(fs.current.geom.vh || window.innerHeight, layout.edgePad);
    return clamp01((clientY - map.base) / map.span);
  };

  if (!mode) return null;

  return (
    <>
      <div
        ref={railRef}
        role="scrollbar"
        aria-controls="main"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        aria-label="Scroll position ruler"
        className="fixed inset-y-0 right-0 z-40 cursor-crosshair overflow-hidden"
        style={{ width: railW }}
        onClick={(e) => {
          if (fs.current.dragMoved > 4) {
            fs.current.dragMoved = 0;
            return;
          }
          const pct = clientYToProgress(e.clientY);
          if (onScrubPercent) {
            onScrubPercent(pct);
          } else {
            const maxS = Math.max(1, fs.current.geom.docH - fs.current.geom.vh);
            window.scrollTo({ top: pct * maxS, behavior: 'smooth' });
          }
        }}
        onPointerEnter={
          mode === 'full'
            ? () => {
                fs.current.ghostActive = true;
                scheduleZoom(true);
              }
            : undefined
        }
        onPointerLeave={
          mode === 'full'
            ? () => {
                fs.current.ghostActive = false;
                if (!rulerZoomState.dragging) scheduleZoom(false);
              }
            : undefined
        }
        onPointerMove={
          mode === 'full'
            ? (e) => {
                const map = rulerMap(fs.current.geom.vh || window.innerHeight, layout.edgePad);
                const p = clientYToProgress(e.clientY);
                fs.current.ghostY = map.base + p * map.span;
                if (rulerZoomState.dragging) {
                  fs.current.dragMoved = Math.max(
                    fs.current.dragMoved,
                    Math.abs(e.clientY - fs.current.dragStartY),
                  );
                  onScrubPercent?.(p);
                }
              }
            : undefined
        }
        onPointerDown={
          mode === 'full'
            ? (e) => {
                e.preventDefault();
                fs.current.dragStartY = e.clientY;
                fs.current.dragMoved = 0;
                rulerZoomState.dragging = true;
                e.currentTarget.setPointerCapture(e.pointerId);
              }
            : undefined
        }
        onPointerUp={
          mode === 'full'
            ? (e) => {
                if (!rulerZoomState.dragging) return;
                rulerZoomState.dragging = false;
                const rect = railRef.current?.getBoundingClientRect();
                const inside =
                  !!rect &&
                  e.clientX >= rect.left &&
                  e.clientX <= rect.right &&
                  e.clientY >= rect.top &&
                  e.clientY <= rect.bottom;
                if (!inside) {
                  fs.current.ghostActive = false;
                  scheduleZoom(false);
                }
              }
            : undefined
        }
      >
        {/* Feathered frosted glass gutter underlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            backdropFilter: 'blur(9px)',
            WebkitBackdropFilter: 'blur(9px)',
            backgroundColor: 'var(--eyebrow-bg)',
            maskImage: 'linear-gradient(to left, black 42%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to left, black 42%, transparent 100%)',
          }}
        />

        {/* Tick track synchronized 1:1 with document height */}
        <div
          ref={trackRef}
          aria-hidden="true"
          className="absolute inset-x-0 top-0"
          style={{ height: geom.docH }}
        >
          {ticks.map((t, i) => (
            <div
              key={t.pct}
              ref={(el) => {
                tickRowRefs.current[i] = el;
              }}
              className="absolute inset-x-0"
              style={{ top: t.docY, height: 0 }}
            >
              <span
                ref={(el) => {
                  lineRefs.current[i] = el;
                }}
                className="absolute right-0 top-0 block bg-[var(--ink-strong)]"
                style={{
                  width: t.major ? 14 : 7,
                  height: 1,
                  opacity: t.alpha,
                  transformOrigin: 'right center',
                }}
              />
              {t.major && (
                <span
                  ref={(el) => {
                    labelRefs.current[i] = el;
                  }}
                  className="absolute -translate-y-1/2 font-mono text-[var(--ink-strong)]"
                  style={{
                    right: 17,
                    top: 0,
                    fontSize: 8.5,
                    letterSpacing: '0.06em',
                    opacity: 0.52,
                  }}
                >
                  {t.pct}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Zoomed viewport bracket */}
        {mode === 'full' && (
          <div
            ref={bracketRef}
            aria-hidden="true"
            className="absolute inset-x-0 top-0"
            style={{ height: 0, opacity: 0 }}
          >
            <div className="absolute inset-0 bg-[var(--ink-strong)] opacity-10" />
            <span className="absolute inset-x-0 top-0 block h-px bg-[var(--ink-strong)]/50" />
            <span className="absolute inset-x-0 bottom-0 block h-px bg-[var(--ink-strong)]/50" />
          </div>
        )}

        {/* Active Cobalt Needle & Rolling 3-digit Percentage Odometer */}
        <div
          ref={needleRef}
          aria-hidden="true"
          className="absolute inset-x-0 top-0"
          style={{ height: 0 }}
        >
          <span
            className="absolute inset-x-0 top-0 block h-px bg-[var(--accent)]"
            style={{ boxShadow: '0 0 8px var(--accent)' }}
          />
          <span
            ref={readoutRef}
            className="absolute right-1 whitespace-nowrap font-mono text-[var(--accent-bright)]"
            style={{ top: 4, fontSize: 9, letterSpacing: '0.08em' }}
          >
            <span className="ruler-digits">
              {[0, 1, 2].map((c) => (
                <span
                  key={c}
                  ref={(el) => {
                    digitRefs.current[c] = el;
                  }}
                  className="ruler-digit-col"
                >
                  {'0123456789'.split('').map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </span>
              ))}
            </span>
            <span style={{ marginLeft: 1 }}>%</span>
          </span>
        </div>
      </div>

      {/* Hover ghost target indicator */}
      {mode === 'full' && (
        <div
          ref={ghostRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-y-0 right-0 z-40"
          style={{ width: railW, height: 0, opacity: 0, top: 0 }}
        >
          <div
            className="absolute right-0 block bg-[var(--ink-strong)]"
            style={{ top: -1, width: railW, height: 2 }}
          />
        </div>
      )}

      <HeadingFlow
        mode={mode}
        sections={sections}
        geom={geom}
        onJumpToSection={onJumpToSection}
      />
    </>
  );
}
