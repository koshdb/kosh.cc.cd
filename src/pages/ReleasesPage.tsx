import { ArrowDownToLine, Calendar, ExternalLink, FileCheck2, RefreshCw } from 'lucide-react';
import { SectionEyebrow, SectionShell } from '../components/SectionShell';
import type { LiveGitHubRelease } from '../utils/githubReleases';
import { GITHUB_REPO_URL } from '../utils/osDetect';

interface ReleasesPageProps {
  releases: LiveGitHubRelease[];
  loading: boolean;
  isLive: boolean;
  onNavigateDownload: () => void;
}

function formatIsoDate(iso: string): string {
  if (!iso) return 'Recent release';
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export function ReleasesPage({
  releases,
  loading,
  isLive,
  onNavigateDownload,
}: ReleasesPageProps) {
  return (
    <div className="pt-[52px]">
      <SectionShell id="releases-hero" rulerLabel="RELEASES">
        <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
          <div className="flex flex-wrap items-center gap-3">
            <p className="hud-label text-[var(--accent)]">Release History &amp; Auto-Update Feed</p>
            <span className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--surface)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--success)]">
              <RefreshCw
                className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isLive ? 'Synced live with GitHub Releases' : 'Static release archive'}</span>
            </span>
          </div>

          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold tracking-[-0.035em] text-[var(--ink-strong)] sm:text-5xl lg:text-6xl lg:leading-[1.05]">
            Every release, changelog, and verified checksum archive.
          </h1>
          <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--ink-muted)]">
            Kosh checks GitHub Releases automatically inside the desktop IDE, verifies SHA-256
            checksums before touching disk, swaps bundles atomically, and displays these release notes
            right after restarting.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="/download"
              onClick={(e) => {
                e.preventDefault();
                onNavigateDownload();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--cta-bg)] px-5 py-2.5 font-mono text-xs font-semibold text-[var(--cta-ink)] hover:bg-[var(--cta-hover)] transition-colors"
            >
              <ArrowDownToLine className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Download Latest</span>
            </a>
            <a
              href={`${GITHUB_REPO_URL}/releases`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 border border-[var(--hairline-strong)] bg-[var(--surface)] px-5 py-2.5 font-mono text-xs font-medium text-[var(--ink-strong)] hover:border-[var(--accent)] transition-colors"
            >
              <span>Browse on GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </SectionShell>

      <SectionShell id="release-timeline" rulerLabel="HISTORY">
        <SectionEyebrow
          index="01"
          label="Published Builds"
          annotation={`${releases.length} release${releases.length === 1 ? '' : 's'} indexed`}
        />

        <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
          <div className="space-y-8">
            {releases.map((rel, idx) => (
              <article
                key={rel.tagName}
                className={`border p-7 sm:p-9 ${
                  idx === 0
                    ? 'border-[var(--accent)] bg-[var(--surface)]'
                    : 'border-[var(--hairline)] bg-[var(--surface)]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--hairline)] pb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display text-2xl font-semibold text-[var(--ink-strong)]">
                        {rel.name}
                      </h2>
                      <span className="border border-[var(--hairline-strong)] bg-[var(--canvas)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink)]">
                        {rel.tagName}
                      </span>
                      {idx === 0 && (
                        <span className="bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent)]">
                          Latest
                        </span>
                      )}
                      {rel.prerelease && (
                        <span className="border border-[var(--hairline)] px-2 py-0.5 font-mono text-[10px] text-[var(--warning)] uppercase">
                          Beta
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-4 font-mono text-xs text-[var(--ink-faint)]">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{formatIsoDate(rel.publishedAt)}</span>
                      </span>
                      {rel.assets.length > 0 && (
                        <span>{rel.assets.length} verified assets</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <a
                      href={rel.checksumsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--canvas)] px-3.5 py-2 font-mono text-xs text-[var(--ink-muted)] hover:text-[var(--ink-strong)]"
                    >
                      <FileCheck2 className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                      <span>SHA256SUMS</span>
                    </a>
                    <a
                      href={rel.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 border border-[var(--hairline-strong)] bg-[var(--canvas)] px-3.5 py-2 font-mono text-xs text-[var(--ink-strong)] hover:border-[var(--accent)]"
                    >
                      <span>GitHub</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                {rel.highlights.length > 0 && (
                  <ul className="mt-6 space-y-2.5 text-sm text-[var(--ink-muted)]">
                    {rel.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 bg-[var(--accent)]"
                        />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {rel.assets.length > 0 && (
                  <div className="mt-7 border-t border-[var(--hairline)] pt-5">
                    <p className="hud-label text-[var(--ink-faint)] mb-3">Primary Installers</p>
                    <div className="flex flex-wrap gap-2.5">
                      {rel.assets
                        .filter((a) => a.platform !== 'checksums' && a.platform !== 'source')
                        .slice(0, 8)
                        .map((asset) => (
                          <a
                            key={asset.name}
                            href={asset.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-1.5 font-mono text-[11px] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--ink-strong)] transition-colors"
                          >
                            <ArrowDownToLine
                              className="h-3 w-3 text-[var(--accent)]"
                              aria-hidden="true"
                            />
                            <span>{asset.name}</span>
                            <span className="text-[var(--ink-faint)]">{asset.sizeMb}</span>
                          </a>
                        ))}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </SectionShell>
    </div>
  );
}
