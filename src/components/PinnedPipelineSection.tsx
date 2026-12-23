import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Pause, Play, RotateCcw } from 'lucide-react';
import {
  PIPELINE_CHAPTERS,
  computePipelineState,
  computePipelineStateFromMorph,
  getSnapProgressForChapter,
  type InterpolatedPipelineState,
} from '../utils/pipelineState';
import { supportsWebGL2 } from '../utils/webglDetect';
import type { ShaderInspectorPreset } from './PipelineStageCanvas';
import { SectionEyebrow, SectionShell } from './SectionShell';

const SHADER_PRESETS: { id: ShaderInspectorPreset; label: string }[] = [
  { id: 'alpha-morph', label: 'Alpha Particles' },
  { id: 'cad-solid', label: 'CAD Solid + Core' },
  { id: 'wire-lattice', label: 'Wire Lattice' },
];

const PipelineStageCanvas = lazy(() =>
  import('./PipelineStageCanvas').then(m => ({ default: m.PipelineStageCanvas }))
);

export function PinnedPipelineSection() {
  const [loadStage, setLoadStage] = useState(false);
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setLoadStage(supportsWebGL2());
        observer.disconnect();
      }
    }, { rootMargin: '400px' });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const manualOverrideRef = useRef<boolean>(false);

  const [activeIndex, setActiveIndex] = useState(0);
  const [morphValue, setMorphValue] = useState(0);
  const [explodeAmount, setExplodeAmount] = useState(0.08);
  const [shaderPreset, setShaderPreset] = useState<ShaderInspectorPreset>('alpha-morph');
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);

  const pipelineStateRef = useRef<InterpolatedPipelineState>(computePipelineState(0));
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionEl,
        start: 'top 22%',
        end: 'bottom 78%',
        scrub: 0.3,
        onUpdate: (self) => {
          if (manualOverrideRef.current) return;
          const next = computePipelineState(self.progress);
          pipelineStateRef.current = next;
          setActiveIndex((prev) => (prev === next.activeIndex ? prev : next.activeIndex));
          setMorphValue(Number(next.morph.toFixed(2)));
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleY(${Math.max(0.06, self.progress)})`;
          }
        },
      });
    }, sectionEl);

    return () => {
      ctx.revert();
    };
  }, []);

  const handleSelectChapter = (idx: number) => {
    manualOverrideRef.current = false;
    const snapProgress = getSnapProgressForChapter(idx);
    const nextState = computePipelineState(snapProgress);
    pipelineStateRef.current = nextState;
    setActiveIndex(idx);
    setMorphValue(Number(nextState.morph.toFixed(2)));
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleY(${Math.max(0.08, snapProgress)})`;
    }
    const targetEl = chapterRefs.current[idx];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleManualMorphScrub = (nextMorph: number) => {
    manualOverrideRef.current = true;
    const nextState = computePipelineStateFromMorph(nextMorph);
    pipelineStateRef.current = nextState;
    setMorphValue(nextMorph);
    setActiveIndex(nextState.activeIndex);
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleY(${Math.max(0.08, nextMorph / 3)})`;
    }
  };

  const currentChapter = PIPELINE_CHAPTERS[activeIndex];

  return (
    <SectionShell id="pipeline" rulerLabel="PIPELINE">
      <SectionEyebrow
        index="04"
        label="Execution Pipeline"
        annotation="Interactive 3D topology · Scroll or scrub live"
      />

      <div
        ref={sectionRef}
        data-active-chapter={currentChapter.id}
        className="px-6 py-20 sm:px-10 md:py-24 lg:px-12"
      >
        <div className="mb-14 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              data-reveal
              className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-strong)] sm:text-4xl lg:text-[42px] lg:leading-[1.1]"
            >
              From database wire protocol to{' '}
              <span className="text-[var(--accent)]">rendered desktop pixels.</span>
            </h2>
            <p data-reveal className="mt-3 text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
              Drag to orbit 360°, step through each architectural stage, or scrub the morph control to
              inspect how drivers, virtualization, shaders, and safety rules connect.
            </p>
          </div>
          <div className="font-mono text-xs text-[var(--ink-faint)]">
            Active Stage:{' '}
            <span className="text-[var(--ink-strong)] font-semibold">{currentChapter.topologyLabel}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          <div className="relative lg:col-span-5 pl-8 sm:pl-10">
            <div
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute left-0 top-1 bottom-1 w-4 font-mono text-[9.5px] tracking-[0.2em] text-[var(--ink-faint)] uppercase"
            >
              <span className="sticky top-[112px] inline-block vertical-rail-text">
                <span className="text-[var(--accent)]">04</span> // DRIVER // GRID // GPUI // GUARDRAILS
              </span>
            </div>
            <div className="absolute left-5 top-1 bottom-1 w-px bg-[var(--hairline)]">
              <div
                ref={progressBarRef}
                className="w-full h-full origin-top transition-transform duration-150"
                style={{
                  transform: 'scaleY(0.12)',
                  background: 'linear-gradient(to bottom, var(--accent), var(--ink-strong), var(--success))',
                }}
              />
            </div>

            <div className="space-y-6 lg:space-y-12">
              {PIPELINE_CHAPTERS.map((chapter, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <div
                    key={chapter.id}
                    ref={(el) => {
                      chapterRefs.current[idx] = el;
                    }}
                    className={`border p-6 sm:p-7 transition-all duration-200 ${
                      isActive
                        ? 'border-[var(--accent)] bg-[var(--surface-elevated)]'
                        : 'border-[var(--hairline)] bg-[var(--surface)] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--ink-faint)] mb-2.5">
                      <span className={isActive ? 'text-[var(--accent)] font-semibold' : 'text-[var(--ink-strong)]'}>
                        [{chapter.indexLabel}] {chapter.topologyLabel}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--ink-strong)]">
                      {chapter.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm font-medium text-[var(--ink)]">
                      {chapter.summary}
                    </p>
                    <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[var(--ink-muted)]">
                      {chapter.detail}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--hairline)] pt-4 text-xs">
                      <div>
                        <div className="font-mono text-[10px] text-[var(--ink-faint)]">Subsystem</div>
                        <div className="mt-0.5 font-mono font-medium text-[var(--ink-strong)]">
                          {chapter.gpuBackendLabel}
                        </div>
                      </div>
                      <div>
                        <div className="font-mono text-[10px] text-[var(--ink-faint)]">Stage</div>
                        <div className="mt-0.5 font-mono font-medium text-[var(--success)] tabular-nums">
                          {chapter.shortLabel}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectChapter(idx)}
                      className={`mt-4 font-mono text-xs transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[var(--ink-strong)] font-semibold'
                          : 'text-[var(--accent)] hover:text-[var(--ink-strong)]'
                      }`}
                    >
                      {isActive ? 'Focused in viewport' : `Focus ${chapter.shortLabel} ->`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 lg:sticky lg:top-[104px] z-20">
            <div className="relative border border-[var(--hairline-strong)] bg-[var(--canvas)]">

              <div className="webgl-hud-surface flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 border-x-0 border-t-0 border-b border-[var(--hairline)] px-3 py-2.5">
                <div
                  className="flex min-w-0 max-w-full overflow-x-auto border border-[var(--hairline)] bg-[var(--canvas)]"
                  role="tablist"
                  aria-label="Pipeline stages"
                >
                  {PIPELINE_CHAPTERS.map((chapter, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={chapter.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => handleSelectChapter(idx)}
                        className={`px-2.5 py-1.5 font-mono text-[10.5px] transition-colors whitespace-nowrap shrink-0 cursor-pointer border-r last:border-r-0 border-[var(--hairline)] ${
                          isActive
                            ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] font-semibold'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
                        }`}
                      >
                        {chapter.indexLabel} {chapter.shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setAutoOrbit((prev) => !prev)}
                    aria-label={autoOrbit ? 'Pause camera orbit' : 'Resume camera orbit'}
                    className="inline-flex h-8 w-8 items-center justify-center border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-strong)] hover:border-[var(--hairline-strong)] cursor-pointer"
                  >
                    {autoOrbit ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetSignal((s) => s + 1)}
                    aria-label="Reset camera view"
                    className="inline-flex h-8 w-8 items-center justify-center border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-strong)] hover:border-[var(--hairline-strong)] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="relative h-[380px] sm:h-[420px]">
                {loadStage && <Suspense fallback={null}>
                <PipelineStageCanvas
                  pipelineStateRef={pipelineStateRef}
                  shaderPreset={shaderPreset}
                  explodeAmount={explodeAmount}
                  autoOrbit={autoOrbit}
                  resetSignal={resetSignal}
                />
                </Suspense>}
              </div>

              <div className="border-t border-[var(--hairline)] bg-[var(--surface-sunken)] p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <label className="md:col-span-6 flex flex-col gap-1.5">
                    <span className="flex items-center justify-between font-mono text-[11px] text-[var(--ink-muted)]">
                      <span>Stage Morph</span>
                      <span className="text-[var(--accent)] tabular-nums">
                        {morphValue.toFixed(2)} / 3.00
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={3}
                      step={0.01}
                      value={morphValue}
                      aria-label="Morph topology slider"
                      onChange={(e) => handleManualMorphScrub(parseFloat(e.target.value))}
                      className="w-full accent-[var(--accent)] cursor-pointer"
                    />
                  </label>

                  <label className="md:col-span-6 flex flex-col gap-1.5">
                    <span className="flex items-center justify-between font-mono text-[11px] text-[var(--ink-muted)]">
                      <span>Particle Dispersion</span>
                      <span className="text-[var(--success)] tabular-nums">
                        {Math.round(explodeAmount * 100)}%
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={explodeAmount}
                      aria-label="Alpha particle dispersion"
                      onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                      className="w-full accent-[var(--success)] cursor-pointer"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-3">
                  <span className="font-mono text-[11px] text-[var(--ink-muted)]">Shader Style</span>
                  <div
                    className="inline-flex max-w-full flex-wrap border border-[var(--hairline)] bg-[var(--canvas)]"
                    role="group"
                    aria-label="Live shader mode"
                  >
                    {SHADER_PRESETS.map((preset) => {
                      const selected = shaderPreset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setShaderPreset(preset.id)}
                          className={`px-3 py-1.5 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer border-r last:border-r-0 border-[var(--hairline)] ${
                            selected
                              ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] font-semibold'
                              : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-t border-[var(--hairline)] pt-3 text-[11px]">
                  <div>
                    <div className="font-mono text-[10px] text-[var(--ink-faint)]">Subsystem</div>
                    <div className="mt-0.5 font-mono text-[var(--ink-strong)]">
                      {currentChapter.gpuBackendLabel}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-[var(--ink-faint)]">Topology</div>
                    <div
                      className="mt-0.5 font-mono text-[var(--accent)]"
                      data-testid="active-shader-mode"
                    >
                      {currentChapter.topologyLabel}
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-[10px] text-[var(--ink-faint)]">Engines Shared</div>
                    <div className="mt-0.5 font-mono text-[var(--ink-strong)] tabular-nums">
                      Native Rust drivers
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
