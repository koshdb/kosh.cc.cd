import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { INTRO_TIMING, introClock } from '../../utils/introClock';
import {
  RULER_LAYOUT_DEFAULTS,
  RULER_MOTION_DEFAULTS,
  RULER_NAV_H,
  clamp01,
  computeSectionPhase,
  easeInOutCubic,
  interpolateLetterPose,
  rulerMap,
  type LetterPose,
  type MeasuredSection,
  type RulerMode,
  type WordMetrics,
} from '../../utils/rulerMath';

interface WordRefs {
  letters: (HTMLSpanElement | null)[];
  hit: HTMLAnchorElement | null;
}

export const rulerZoomState = { target: 0, p: 0, dragging: false };

export const rulerOccupancyState: {
  spans: { top: number; bottom: number; k: number }[];
} = {
  spans: [],
};

function measureLabels(labels: string[]): Record<string, WordMetrics> {
  const probe = document.createElement('div');
  probe.className = 'font-display font-semibold';
  probe.style.cssText =
    'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;font-size:100px;line-height:1;letter-spacing:-0.015em;';
  document.body.appendChild(probe);

  const out: Record<string, WordMetrics> = {};
  for (const label of labels) {
    probe.textContent = label;
    const textNode = probe.firstChild;
    const range = document.createRange();
    const cum: number[] = [0];
    const adv: number[] = [];

    if (textNode) {
      const originX = probe.getBoundingClientRect().left;
      let prevRight = originX;
      for (let i = 0; i < label.length; i++) {
        range.setStart(textNode, 0);
        range.setEnd(textNode, i + 1);
        const right = range.getBoundingClientRect().right;
        const w = Math.max(0.22, (right - prevRight) / 100);
        adv.push(w);
        cum.push((cum[i] ?? 0) + w);
        prevRight = right;
      }
      cum.pop();
    } else {
      for (let i = 0; i < label.length; i++) {
        cum.push(i * 0.56);
        adv.push(0.56);
      }
    }

    const total = cum.length > 0 ? cum[cum.length - 1] + adv[adv.length - 1] : 0;
    out[label] = { adv, cum, total };
  }
  probe.remove();
  return out;
}

function poolMask(at: '0%' | '100%') {
  return `radial-gradient(ellipse 86% 78% at 100% ${at}, black 36%, transparent 100%)`;
}

export function HeadingFlow({
  mode,
  sections,
  geom,
  onJumpToSection,
}: {
  mode: RulerMode;
  sections: MeasuredSection[];
  geom: { docH: number; vh: number; vw: number };
  onJumpToSection: (sectionId: string) => void;
}) {
  const [metrics, setMetrics] = useState<Record<string, WordMetrics> | null>(null);
  const wordRefs = useRef<WordRefs[]>([]);
  const topPoolRef = useRef<HTMLDivElement>(null);
  const bottomPoolRef = useRef<HTMLDivElement>(null);

  const hoverWi = useRef(-1);
  const hoverK = useMemo(() => new Float32Array(sections.length), [sections.length]);
  const pressUntil = useMemo(() => new Float32Array(sections.length), [sections.length]);

  const fs = useRef({
    lastY: 0,
    vel: 0,
    snapSince: null as number | null,
    armed: true,
    jumping: false,
  });

  const layout = RULER_LAYOUT_DEFAULTS;
  const motion = RULER_MOTION_DEFAULTS;
  const labelsKey = sections.map((s) => s.label).join('|');

  useEffect(() => {
    if (mode !== 'full' || !sections.length) return;
    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      setMetrics(measureLabels(sections.map((s) => s.label)));
    };
    const fonts = document.fonts;
    if (fonts?.ready) {
      fonts.ready.then(run).catch(run);
      fonts.addEventListener?.('loadingdone', run);
    } else {
      run();
    }
    return () => {
      cancelled = true;
      fonts?.removeEventListener?.('loadingdone', run);
    };
  }, [mode, labelsKey, sections]);

  useEffect(() => {
    if (mode !== 'full' || !metrics || !sections.length || !geom.docH) return;

    const tick = (_time: number, deltaMs: number) => {
      const st = fs.current;
      const { docH, vh, vw } = geom;
      if (!vh) return;
      const dt = Math.min(deltaMs / 1000, 0.1) || 0.016;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, docH - vh);
      const progress = clamp01(scrollY / maxScroll);
      const map = rulerMap(vh, layout.edgePad);
      const drift = map.drift(progress);

      const raw = (scrollY - st.lastY) / dt;
      st.lastY = scrollY;
      st.vel += (raw - st.vel) * (1 - Math.exp(-6 * dt));

      const thresholdY = (layout.thresholdPct / 100) * vh;
      const yTopLine = RULER_NAV_H + layout.topPad;
      const yQueueLine = vh - layout.queuePad;
      const hp = layout.headingPx;
      const rs = layout.ridingPx / hp;
      const qs = layout.queuePx / hp;
      const railCenterX = vw - layout.railW / 2;
      const zoomE = easeInOutCubic(rulerZoomState.p);
      const queueAlpha = 0.42;

      const phases = sections.map((s, wi) => {
        const m = metrics[s.label];
        const rideLen = (m?.total ?? 0) * hp * rs;
        const heroEl = s.isHero ? document.getElementById(s.id) : null;
        const heroRect = heroEl?.getBoundingClientRect();
        const heroTopY = heroRect ? heroRect.top + heroRect.height * 0.42 : null;
        return {
          ...computeSectionPhase({
            isHero: s.isHero,
            index: wi,
            scrollY,
            maxScroll,
            vh,
            anchor: s.anchor,
            bottom: s.bottom,
            drift,
            thresholdY,
            rideLen,
            yQueueLine,
            heroTopY,
            motion,
          }),
          rideLen,
          yq: 0,
        };
      });

      // Continuous smooth demotion based strictly on the next section's flip progress
      // (eliminates discrete integer jumps when crossing flipP == 1.0)
      let qSlot = 0;
      for (let wi = phases.length - 1; wi >= 0; wi--) {
        if (phases[wi].detachP >= 1) continue;
        phases[wi].yq = yQueueLine - qSlot * layout.queueSlot;
        qSlot++;
      }

      // Contrast pools fade in proportionally to stacked / queued occupancy
      let topK = 0;
      let botK = 0;
      for (let wi = 0; wi < phases.length; wi++) {
        if (phases[wi].flipP > topK) topK = phases[wi].flipP;
        if (!sections[wi].isHero) {
          const q = 1 - phases[wi].detachP;
          if (q > botK) botK = q;
        }
      }
      if (topPoolRef.current) topPoolRef.current.style.opacity = String(0.88 * topK);
      if (bottomPoolRef.current) bottomPoolRef.current.style.opacity = String(0.88 * botK);

      const horizPose = (
        m: WordMetrics,
        i: number,
        yLine: number,
        scale: number,
        alpha: number,
      ): LetterPose => {
        const along = (m.cum[i] + m.adv[i] / 2) * hp * scale;
        const inward = layout.railW + layout.textPad + (m.total * hp * scale - along);
        return {
          x: vw - inward,
          y: yLine,
          rot: 0,
          scale,
          alpha,
        };
      };

      const ridePose = (m: WordMetrics, i: number, top: number): LetterPose => ({
        x: railCenterX,
        y: top + (m.total - m.cum[i] - m.adv[i] / 2) * hp * rs,
        rot: -90,
        scale: rs,
        alpha: queueAlpha,
      });

      for (let wi = 0; wi < sections.length; wi++) {
        const s = sections[wi];
        const m = metrics[s.label];
        const refs = wordRefs.current[wi];
        if (!m || !refs) continue;

        const { v, rideLen, flipP, detachP, yq } = phases[wi];
        const n = m.adv.length;
        const nextFlip = wi + 1 < phases.length ? easeInOutCubic(phases[wi + 1].flipP) : 0;

        const yStacked = yTopLine + wi * layout.queueSlot + layout.currentGap * (1 - nextFlip);
        const sStacked = 1 - (1 - qs) * nextFlip;
        const aStacked = 1 - (1 - queueAlpha) * nextFlip;

        let p: number;
        let from: (i: number) => LetterPose;
        let to: (i: number) => LetterPose;
        let reverseStagger = false;

        if (s.isHero) {
          const alpha = flipP > 0.05 ? clamp01((flipP - 0.05) / 0.3) * aStacked : 0;
          p = 1;
          from = (i) => horizPose(m, i, yStacked, sStacked, alpha);
          to = from;
        } else if (flipP > 0) {
          p = flipP;
          reverseStagger = true;
          from = (i) => ridePose(m, i, v);
          to = (i) => horizPose(m, i, yStacked, sStacked, aStacked);
        } else if (detachP > 0 && detachP < 1) {
          p = detachP;
          reverseStagger = true;
          const vForm = yq - rideLen;
          from = (i) => horizPose(m, i, yq, qs, queueAlpha);
          to = (i) => ridePose(m, i, vForm);
        } else if (detachP >= 1) {
          p = 1;
          from = (i) => ridePose(m, i, v);
          to = from;
        } else {
          p = 0;
          from = (i) => horizPose(m, i, yq, qs, queueAlpha);
          to = from;
        }

        const mapY = map.base + ((s.isHero ? 0 : s.anchor) / docH) * map.span;
        const hk = (hoverK[wi] +=
          ((hoverWi.current === wi ? 1 : 0) - hoverK[wi]) * (1 - Math.exp(-dt / 0.08)));
        const pk = clamp01((pressUntil[wi] - performance.now()) / 350);

        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;
        let maxAlpha = 0;

        for (let i = 0; i < n; i++) {
          const el = refs.letters[i];
          if (!el) continue;

          const basePose =
            from === to || p >= 0.999
              ? to(i)
              : p <= 0.001
                ? from(i)
                : interpolateLetterPose({
                    from: from(i),
                    to: to(i),
                    progress: p,
                    letterIndex: i,
                    letterCount: n,
                    reverseStagger,
                    stagger: motion.stagger,
                    inwardArcPx: -motion.arc,
                  });

          let { x, y, rot, scale, alpha } = basePose;

          if (zoomE > 0) {
            const mp = horizPose(m, i, mapY, qs, 0.88);
            x += (mp.x - x) * zoomE;
            y += (mp.y - y) * zoomE;
            rot *= 1 - zoomE;
            scale += (mp.scale - scale) * zoomE;
            alpha += (mp.alpha - alpha) * zoomE;
          }

          const instrGate = introClock.done
            ? 1
            : clamp01((introClock.t - INTRO_TIMING.instrAt) / 0.34);
          const finalAlpha = Math.min(1, alpha + (1 - alpha) * hk) * instrGate;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
          el.style.opacity = finalAlpha.toFixed(3);
          el.style.color = pk > 0.01 ? '#5B7CFA' : '';

          if (finalAlpha > 0.03) {
            const hw = Math.max(m.adv[i] * hp * scale * 0.55, 6);
            const hh = Math.max(hp * scale * 0.55, 6);
            const rx = Math.abs(rot) > 45 ? hh : hw;
            const ry = Math.abs(rot) > 45 ? hw : hh;
            if (x - rx < minX) minX = x - rx;
            if (x + rx > maxX) maxX = x + rx;
            if (y - ry < minY) minY = y - ry;
            if (y + ry > maxY) maxY = y + ry;
            if (finalAlpha > maxAlpha) maxAlpha = finalAlpha;
          }
        }

        if (refs.hit) {
          if (maxAlpha > 0.04 && Number.isFinite(minX)) {
            refs.hit.style.transform = `translate3d(${(minX - 6).toFixed(1)}px, ${(minY - 4).toFixed(1)}px, 0)`;
            refs.hit.style.width = `${Math.max(20, maxX - minX + 12).toFixed(1)}px`;
            refs.hit.style.height = `${Math.max(18, maxY - minY + 8).toFixed(1)}px`;
            refs.hit.style.pointerEvents = 'auto';
          } else {
            refs.hit.style.pointerEvents = 'none';
            refs.hit.style.width = '0px';
            refs.hit.style.height = '0px';
          }
        }
      }

      // Report riding vertical columns to ScrollRuler so percentage labels yield cleanly
      const nextSpans: { top: number; bottom: number; k: number }[] = [];
      for (let wi = 0; wi < sections.length; wi++) {
        if (sections[wi].isHero) continue;
        const { v, rideLen, flipP, detachP } = phases[wi];
        if (flipP < 1 && detachP > 0.05) {
          nextSpans.push({
            top: v,
            bottom: v + rideLen,
            k: Math.min(detachP, 1 - flipP),
          });
        }
      }
      rulerOccupancyState.spans = nextSpans;
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      rulerOccupancyState.spans = [];
    };
  }, [mode, metrics, sections, geom, layout, motion, hoverK, pressUntil]);

  if (mode !== 'full') {
    return (
      <div className="pointer-events-none fixed right-3 top-20 z-40 hidden flex-col items-end gap-1.5 lg:flex">
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            onClick={(e) => {
              e.preventDefault();
              onJumpToSection(s.id);
            }}
            className="pointer-events-auto border border-[var(--hairline)] bg-[var(--surface)]/95 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase text-[var(--ink-muted)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-strong)] transition-colors"
          >
            {s.label}
          </a>
        ))}
      </div>
    );
  }

  const maxLetters = Math.max(1, ...sections.map((s) => s.label.length));
  const poolW = Math.max(240, maxLetters * layout.headingPx * 0.72 + 120);
  const topPoolH =
    RULER_NAV_H + layout.topPad + sections.length * layout.queueSlot + layout.currentGap + 84;
  const bottomPoolH = layout.queuePad + sections.length * layout.queueSlot + 74;

  return (
    <>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[39]">
        <div
          ref={topPoolRef}
          className="absolute top-0 right-0"
          style={{
            width: poolW,
            height: topPoolH,
            opacity: 0,
            backdropFilter: 'blur(9px)',
            WebkitBackdropFilter: 'blur(9px)',
            backgroundColor: 'var(--eyebrow-bg)',
            maskImage: poolMask('0%'),
            WebkitMaskImage: poolMask('0%'),
          }}
        />
        <div
          ref={bottomPoolRef}
          className="absolute bottom-0 right-0"
          style={{
            width: poolW,
            height: bottomPoolH,
            opacity: 0,
            backdropFilter: 'blur(9px)',
            WebkitBackdropFilter: 'blur(9px)',
            backgroundColor: 'var(--eyebrow-bg)',
            maskImage: poolMask('100%'),
            WebkitMaskImage: poolMask('100%'),
          }}
        />
      </div>

      <div className="pointer-events-none fixed inset-0 z-40">
        {sections.map((s, wi) => {
          const refs = (wordRefs.current[wi] ??= { letters: [], hit: null });
          return (
            <Fragment key={s.id}>
              <a
                href={`#${s.id}`}
                ref={(el) => {
                  refs.hit = el;
                }}
                onClick={(e) => {
                  e.preventDefault();
                  pressUntil[wi] = performance.now() + 350;
                  onJumpToSection(s.id);
                }}
                onPointerEnter={() => {
                  hoverWi.current = wi;
                }}
                onPointerLeave={() => {
                  if (hoverWi.current === wi) hoverWi.current = -1;
                }}
                aria-label={`Jump to ${s.label}`}
                className="pointer-events-auto absolute top-0 left-0 cursor-pointer"
              />
              {s.label.split('').map((ch, li) => (
                <span
                  key={li}
                  ref={(el) => {
                    refs.letters[li] = el;
                  }}
                  aria-hidden="true"
                  className="font-display font-semibold absolute top-0 left-0 whitespace-pre text-[var(--ink-strong)] select-none"
                  style={{
                    fontSize: layout.headingPx,
                    lineHeight: 1,
                    opacity: 0,
                    letterSpacing: '-0.015em',
                    willChange: 'transform, opacity',
                    textShadow: '0 0 6px var(--canvas)',
                  }}
                >
                  {ch}
                </span>
              ))}
            </Fragment>
          );
        })}
      </div>
    </>
  );
}
