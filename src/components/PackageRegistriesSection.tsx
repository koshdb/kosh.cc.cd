import { useRef, useState, type KeyboardEvent } from 'react';
import {
  Check,
  CheckCircle2,
  Clock3,
  Copy,
  ExternalLink,
  FileCode2,
  GitPullRequest,
  Package,
} from 'lucide-react';
import {
  filterPackageRegistries,
  PACKAGE_REGISTRIES,
  type PackageRegistryEntry,
  type RegistryStatus,
} from '../utils/registries';
import { SectionEyebrow, SectionShell } from './SectionShell';

type FilterTabId = 'all' | 'live-only' | 'macos' | 'windows' | 'linux';

const FILTER_TABS: { id: FilterTabId; label: string }[] = [
  { id: 'all', label: `All Channels (${PACKAGE_REGISTRIES.length})` },
  {
    id: 'live-only',
    label: `Live Now (${PACKAGE_REGISTRIES.filter((r) => r.status === 'live').length})`,
  },
  { id: 'macos', label: 'macOS' },
  { id: 'windows', label: 'Windows' },
  { id: 'linux', label: 'Linux' },
];

function StatusPill({ status, label }: { status: RegistryStatus; label: string }) {
  if (status === 'live') {
    return (
      <span className="inline-flex items-center gap-1.5 border border-[var(--success)]/45 bg-[var(--success)]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--success)] whitespace-nowrap">
        <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  if (status === 'submitted') {
    return (
      <span className="inline-flex items-center gap-1.5 border border-[var(--warning)]/45 bg-[var(--warning)]/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--warning)] whitespace-nowrap">
        <Clock3 className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  if (status === 'pr-open') {
    return (
      <span className="inline-flex items-center gap-1.5 border border-[var(--accent)]/45 bg-[var(--accent-soft)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--accent)] whitespace-nowrap">
        <GitPullRequest className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 border border-[var(--hairline-strong)] bg-[var(--canvas)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--ink)] whitespace-nowrap">
      <FileCode2 className="h-3 w-3 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

interface PackageRegistriesSectionProps {
  sectionIndex?: string;
}

export function PackageRegistriesSection({
  sectionIndex = '02',
}: PackageRegistriesSectionProps) {
  const [filter, setFilter] = useState<FilterTabId>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const visibleEntries: PackageRegistryEntry[] = filterPackageRegistries(filter);

  const handleSelectFilter = (tabId: FilterTabId, index: number) => {
    setFilter(tabId);
    const el = tabRefs.current[index];
    if (el) {
      el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (index + 1) % FILTER_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + FILTER_TABS.length) % FILTER_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = FILTER_TABS.length - 1;
    if (nextIdx === -1) return;

    e.preventDefault();
    const target = FILTER_TABS[nextIdx];
    handleSelectFilter(target.id, nextIdx);
    tabRefs.current[nextIdx]?.focus();
  };

  const handleCopy = async (entry: PackageRegistryEntry) => {
    if (!entry.command) return;
    try {
      await navigator.clipboard.writeText(entry.command);
      setLiveAnnouncement(`Copied ${entry.name} install command to clipboard.`);
    } catch {
      setLiveAnnouncement(`Clipboard unavailable. Select and copy the ${entry.name} command manually.`);
      return;
    }
    setCopiedId(entry.id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === entry.id ? null : prev));
    }, 1800);
  };

  return (
    <SectionShell id="registries" rulerLabel="REGISTRIES">
      <SectionEyebrow
        index={sectionIndex}
        label="Package Registries & Repositories"
        annotation={`${PACKAGE_REGISTRIES.length} distribution channels across macOS, Windows & Linux`}
      />

      <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
        <div className="mb-8 flex flex-col gap-5">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Multi-Registry Distribution</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--ink-strong)] sm:text-3xl">
              Every official tap, bucket, package repository &amp; upstream submission.
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--ink-muted)]">
              Install immediately via our live Homebrew tap, Scoop bucket, Nix flake, or{' '}
              <code className="font-mono text-xs text-[var(--ink)]">.deb</code> /{' '}
              <code className="font-mono text-xs text-[var(--ink)]">.rpm</code> /{' '}
              <code className="font-mono text-xs text-[var(--ink)]">.AppImage</code> /{' '}
              <code className="font-mono text-xs text-[var(--ink)]">.msix</code> releases—or
              follow upstream pull requests and verified in-repo recipes across Windows and Linux
              repositories.
            </p>
          </div>

          <div className="flex">
            <div
              role="tablist"
              aria-label="Filter registries by operating system or status"
              className="inline-flex max-w-full overflow-x-auto border border-[var(--hairline-strong)] bg-[var(--canvas)]"
            >
              {FILTER_TABS.map((tab, idx) => {
                const selected = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => handleSelectFilter(tab.id, idx)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`kosh-tab min-h-[40px] px-4 py-2 font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer border-r last:border-r-0 border-[var(--hairline)] ${
                      selected
                        ? 'bg-[var(--surface-elevated)] text-[var(--ink-strong)] font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <p className="sr-only" aria-live="polite">
          {liveAnnouncement}
        </p>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="registries-table-caption"
          className="registry-table-wrap border border-[var(--hairline)] bg-[var(--surface)]"
        >
          <table className="registry-table text-xs md:table-fixed">
            <caption id="registries-table-caption" className="sr-only">
              Kosh Package Registries, Live Commands, Status, and Upstream Links
            </caption>
            <thead>
              <tr className="border-b border-[var(--hairline)] font-mono text-[11px] text-[var(--ink-faint)] uppercase">
                <th scope="col" className="w-[30%] border-b border-[var(--hairline)] px-4 py-3.5 font-medium">
                  Registry &amp; Package ID
                </th>
                <th scope="col" className="w-[14%] border-b border-[var(--hairline)] px-3 py-3.5 font-medium">
                  Status
                </th>
                <th scope="col" className="w-[31%] border-b border-[var(--hairline)] px-3 py-3.5 font-medium">
                  Install / Build Command
                </th>
                <th
                  scope="col"
                  className="w-[25%] border-b border-[var(--hairline)] px-4 py-3.5 font-medium text-right"
                >
                  Official Links
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleEntries.map((entry) => {
                const isCopied = copiedId === entry.id;
                return (
                  <tr key={entry.id} className="transition-colors">
                    <th
                      scope="row"
                      className="border-b border-[var(--hairline)] px-4 py-4 align-top font-normal"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={entry.primaryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-[var(--ink-strong)] hover:text-[var(--accent)] transition-colors"
                        >
                          <span>{entry.name}</span>
                          <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                        </a>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                        <span className="border border-[var(--hairline)] bg-[var(--canvas)] px-1.5 py-0.5 text-[var(--ink-muted)]">
                          {entry.platform}
                        </span>
                        <code className="border border-[var(--hairline)] bg-[var(--code-bg)] px-1.5 py-0.5 text-[var(--ink-strong)]">
                          {entry.packageId}
                        </code>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                        {entry.notes}
                      </p>
                    </th>

                    <td
                      data-label="Status"
                      className="border-b border-[var(--hairline)] px-3 py-4 align-top"
                    >
                      <StatusPill status={entry.status} label={entry.statusLabel} />
                    </td>

                    <td
                      data-label="Install Command"
                      className="border-b border-[var(--hairline)] px-3 py-4 align-top"
                    >
                      {entry.command ? (
                        <div className="flex w-full items-center justify-between gap-2 border border-[var(--hairline)] bg-[var(--code-bg)] px-2.5 py-1.5">
                          <code className="min-w-0 flex-1 overflow-x-auto font-mono text-[11px] text-[var(--ink-strong)] select-all whitespace-nowrap">
                            {entry.command}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopy(entry)}
                            aria-label={`Copy ${entry.name} install command`}
                            className="inline-flex min-h-[28px] min-w-[28px] shrink-0 items-center justify-center border border-[var(--hairline)] bg-[var(--surface)] px-2 font-mono text-[11px] text-[var(--ink-strong)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3 w-3 text-[var(--success)]" aria-hidden="true" />
                                <span className="sr-only">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                <span className="sr-only">Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-sm text-[var(--ink-muted)]">
                          {entry.status === 'pr-open' ? 'Awaiting publication' : 'For packaging only'}
                        </span>
                      )}
                    </td>

                    <td
                      data-label="Official Links"
                      className="overflow-hidden border-b border-[var(--hairline)] px-4 py-4 align-top text-right"
                    >
                      <div className="flex flex-wrap justify-start gap-1.5 md:justify-end">
                        <a
                          href={entry.primaryUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[30px] max-w-full items-center gap-1 border border-[var(--hairline-strong)] bg-[var(--canvas)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-strong)] hover:border-[var(--accent)] transition-colors"
                        >
                          <span className="truncate">{entry.primaryLinkLabel}</span>
                          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                        </a>
                        {entry.secondaryLinks.map((sec) => (
                          <a
                            key={sec.url}
                            href={sec.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[30px] max-w-full items-center gap-1 border border-[var(--hairline)] bg-[var(--canvas)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink-strong)] hover:border-[var(--hairline-strong)] transition-colors"
                          >
                            <span className="truncate">{sec.label}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </SectionShell>
  );
}
