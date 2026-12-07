import type { ReactNode } from 'react';

interface SectionShellProps {
  id?: string;
  rulerLabel?: string;
  children: ReactNode;
  className?: string;
  ticks?: boolean;
  isHero?: boolean;
}

/**
 * Shared architectural section frame:
 * - Full-bleed top hairline rule (`[data-draw-rule]`)
 * - Spacious `max-w-[1280px]` container with clean side datum rails
 * - Half-crosshair intersection ticks (`[data-draw-tick]`)
 */
export function SectionShell({
  id,
  rulerLabel,
  children,
  className = '',
  ticks = true,
  isHero = false,
}: SectionShellProps) {
  return (
    <section
      id={id}
      data-choreo
      data-section={rulerLabel ? id || 'section' : undefined}
      data-label={rulerLabel}
      data-hero-section={isHero ? 'true' : undefined}
      className={`relative overflow-x-clip bg-[var(--canvas)] ${className}`}
    >
      <span
        aria-hidden="true"
        data-draw-rule
        className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left bg-[var(--hairline)]"
      />
      <div className="relative mx-auto max-w-[1280px] border-x border-[var(--hairline)]">
        {ticks && (
          <>
            <span
              aria-hidden="true"
              data-draw-tick
              className="tick tick-half z-[31] -top-[5px] -left-[6px]"
            />
            <span
              aria-hidden="true"
              data-draw-tick
              className="tick tick-half z-[31] -top-[5px] -right-[6px]"
            />
          </>
        )}
        {children}
      </div>
    </section>
  );
}

interface SectionEyebrowProps {
  index: string;
  label: string;
  annotation?: string;
}

export function SectionEyebrow({ index, label, annotation }: SectionEyebrowProps) {
  return (
    <div
      data-draw-eyebrow
      className="sticky top-[52px] z-30 border-y border-[var(--hairline)] bg-[var(--eyebrow-bg)] backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-4 px-6 py-3 sm:px-8 lg:px-12">
        <p className="hud-label text-[var(--ink-muted)]">
          <span className="text-[var(--accent)] tabular-nums">{index}</span>
          <span aria-hidden="true" className="mx-2 text-[var(--hairline-strong)]">
            /
          </span>
          <span className="text-[var(--ink-strong)]">{label}</span>
        </p>
        {annotation && (
          <p className="hud-label hidden text-[var(--ink-faint)] sm:block">{annotation}</p>
        )}
      </div>
    </div>
  );
}
