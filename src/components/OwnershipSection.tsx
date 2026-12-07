import { ArrowDownToLine, FileCode2, LockOpen, ShieldCheck } from 'lucide-react';
import { SectionEyebrow, SectionShell } from './SectionShell';

const OWNERSHIP_PILLARS = [
  {
    index: 'A',
    title: 'Inspectable source',
    body: 'Every panel, SQL/MongoDB/Redis introspection path, and GPUI surface lives in one modular Rust repository licensed under Apache-2.0.',
    icon: FileCode2,
    iconAccent: 'text-[var(--accent)]',
  },
  {
    index: 'B',
    title: 'Offline-first local execution',
    body: 'Compiled desktop binaries launch straight on your machine with no login wall, no forced cloud sync, and local JSON configuration.',
    icon: LockOpen,
    iconAccent: 'text-[var(--ink-strong)]',
  },
  {
    index: 'C',
    title: 'Verifiable releases',
    body: 'Every cross-platform release bundle ships alongside published SHA256SUMS.txt and full source archives so builds stay transparent.',
    icon: ShieldCheck,
    iconAccent: 'text-[var(--success)]',
  },
];

interface OwnershipSectionProps {
  onJumpToDownload: () => void;
}

export function OwnershipSection({ onJumpToDownload }: OwnershipSectionProps) {
  return (
    <SectionShell id="ownership" rulerLabel="OWNERSHIP">
      <SectionEyebrow
        index="06"
        label="Ownership"
        annotation="Apache-2.0 open source · Local-first database client"
      />

      <div className="px-6 py-20 sm:px-10 md:py-24 lg:px-12">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              data-reveal
              className="max-w-3xl font-display text-4xl font-semibold leading-[1.06] tracking-[-0.035em] text-[var(--ink-strong)] sm:text-5xl md:text-[54px]"
            >
              Your connections stay on{' '}
              <span className="italic font-normal text-[var(--accent)]">your machine,</span> not a
              cloud proxy.
            </h2>
            <p
              data-reveal
              className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-[var(--ink-muted)]"
            >
              Zero required accounts, zero embedded analytics SDKs, and full control over themes,
              layout presets, shortcuts, and read-only guardrails.
            </p>
          </div>

          <div data-reveal className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onJumpToDownload}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--cta-bg)] px-5 py-2.5 font-mono text-xs font-semibold text-[var(--cta-ink)] hover:bg-[var(--cta-hover)] active:scale-[0.985] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowDownToLine className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Download beta</span>
            </button>
            <a
              href="/release-manifest.json"
              className="inline-flex min-h-[44px] items-center border border-[var(--hairline-strong)] bg-[var(--surface)] px-5 py-2.5 font-mono text-xs font-medium text-[var(--ink-strong)] hover:border-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
            >
              Inspect manifest JSON
            </a>
          </div>
        </div>

        <div
          data-reveal-group
          className="mt-14 grid gap-5 md:grid-cols-3"
        >
          {OWNERSHIP_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.index}
                data-reveal
                className="group border border-[var(--hairline)] bg-[var(--surface)] p-7 sm:p-8 transition-colors hover:border-[var(--hairline-strong)] hover:bg-[var(--surface-elevated)]/60"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="hud-label text-[var(--ink-faint)]">{pillar.index}</span>
                  <Icon
                    className={`h-4 w-4 transition-transform duration-150 group-hover:scale-110 ${pillar.iconAccent}`}
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-6 font-display text-2xl font-medium tracking-[-0.02em] text-[var(--ink-strong)]">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {pillar.body}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </SectionShell>
  );
}
