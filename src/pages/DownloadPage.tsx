import { useState } from 'react';
import { ArrowDownToLine, Check, Copy, ExternalLink, ShieldCheck } from 'lucide-react';
import { DownloadSection } from '../components/DownloadSection';
import { PackageRegistriesSection } from '../components/PackageRegistriesSection';
import { SectionEyebrow, SectionShell } from '../components/SectionShell';
import type { LiveGitHubRelease } from '../utils/githubReleases';
import {
  GITHUB_RELEASE_URL,
  RELEASE_VERSION,
  SHA256SUMS_URL,
  type DetectedEnvironment,
} from '../utils/osDetect';

interface DownloadPageProps {
  env: DetectedEnvironment;
  latestRelease: LiveGitHubRelease;
  isLive: boolean;
  onNavigateReleases: () => void;
}

export function DownloadPage({
  env,
  latestRelease,
  isLive,
  onNavigateReleases,
}: DownloadPageProps) {
  const [copiedSha, setCopiedSha] = useState<string | null>(null);
  const version = latestRelease.version || RELEASE_VERSION;
  const releaseUrl = latestRelease.htmlUrl || GITHUB_RELEASE_URL;
  const sumsUrl = latestRelease.checksumsUrl || SHA256SUMS_URL;

  const scrollToRegistries = () => {
    const el = document.getElementById('registries');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleCopySha = async (name: string, sha: string) => {
    try {
      await navigator.clipboard.writeText(sha);
    } catch {
      // Clipboard fallback
    }
    setCopiedSha(name);
    window.setTimeout(() => {
      setCopiedSha((prev) => (prev === name ? null : prev));
    }, 1800);
  };

  return (
    <div className="pt-[52px]">
      <DownloadSection
        env={env}
        liveRelease={latestRelease}
        onNavigateReleases={onNavigateReleases}
        onNavigateRegistries={scrollToRegistries}
      />

      <PackageRegistriesSection sectionIndex="02" />

      {latestRelease.assets.length > 0 && (
        <SectionShell id="all-release-assets" rulerLabel="ASSETS">
          <SectionEyebrow
            index="03"
            label="Complete Asset Matrix"
            annotation={`${isLive ? 'Live from GitHub API' : 'Synced Manifest'} · v${version} (${latestRelease.assets.length} files)`}
          />

          <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--ink-strong)]">
                  Every installer, binary &amp; archive in v{version}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">
                  Includes Apple Silicon + Intel universal bundles (.dmg, .pkg, .tar.gz), Linux
                  AppImage / DEB / RPM / tar.gz, Windows MSI / MSIX / Setup EXE / ZIP / Chocolatey
                  .nupkg, source archives, and SHA256SUMS.txt.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={sumsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--hairline-strong)] bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--ink-strong)] hover:border-[var(--accent)] transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                  <span>SHA256SUMS.txt</span>
                </a>
                <a
                  href={releaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 border border-[var(--hairline)] bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--ink-muted)] hover:text-[var(--ink-strong)] transition-colors"
                >
                  <span>GitHub Release</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-labelledby="asset-matrix-caption"
              className="registry-table-wrap border border-[var(--hairline)] bg-[var(--surface)]"
            >
              <table className="registry-table text-xs md:min-w-[740px]">
                <caption id="asset-matrix-caption" className="sr-only">
                  Complete list of v{version} installers, archives, byte sizes, and SHA-256 digests
                </caption>
                <thead>
                  <tr className="border-b border-[var(--hairline)] bg-[var(--surface-sunken)] font-mono text-[11px] text-[var(--ink-faint)] uppercase">
                    <th scope="col" className="px-4 py-3 font-medium">Artifact</th>
                    <th scope="col" className="px-4 py-3 font-medium">Platform</th>
                    <th scope="col" className="px-4 py-3 font-medium">Arch</th>
                    <th scope="col" className="px-4 py-3 font-medium">Size</th>
                    <th scope="col" className="px-4 py-3 font-medium">SHA-256 Digest</th>
                    <th scope="col" className="px-4 py-3 font-medium text-right">Download</th>
                  </tr>
                </thead>
                <tbody>
                  {latestRelease.assets.map((asset) => (
                    <tr
                      key={asset.name}
                      className="transition-colors hover:bg-[var(--surface-elevated)]/50"
                    >
                      <th
                        scope="row"
                        className="border-b border-[var(--hairline)] px-4 py-3.5 font-mono font-medium text-[var(--ink-strong)]"
                      >
                        {asset.name}
                      </th>
                      <td
                        data-label="Platform"
                        className="border-b border-[var(--hairline)] px-4 py-3.5 font-mono uppercase text-[var(--ink-muted)]"
                      >
                        {asset.platform}
                      </td>
                      <td
                        data-label="Arch"
                        className="border-b border-[var(--hairline)] px-4 py-3.5 font-mono uppercase text-[var(--ink-muted)]"
                      >
                        {asset.arch}
                      </td>
                      <td
                        data-label="Size"
                        className="border-b border-[var(--hairline)] px-4 py-3.5 font-mono tabular-nums text-[var(--ink)]"
                      >
                        {asset.sizeMb}
                      </td>
                      <td
                        data-label="SHA-256 Digest"
                        className="border-b border-[var(--hairline)] px-4 py-3.5 font-mono text-[11px] text-[var(--ink-faint)]"
                      >
                        {asset.sha256 ? (
                          <div className="inline-flex items-center gap-2">
                            <span title={asset.sha256}>{`${asset.sha256.slice(0, 16)}…`}</span>
                            <button
                              type="button"
                              onClick={() => handleCopySha(asset.name, asset.sha256!)}
                              aria-label={`Copy SHA-256 for ${asset.name}`}
                              className="inline-flex min-h-[26px] min-w-[26px] items-center justify-center border border-[var(--hairline)] bg-[var(--canvas)] px-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-strong)] cursor-pointer"
                            >
                              {copiedSha === asset.name ? (
                                <Check className="h-3 w-3 text-[var(--success)]" aria-hidden="true" />
                              ) : (
                                <Copy className="h-3 w-3" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        ) : (
                          'See SHA256SUMS.txt'
                        )}
                      </td>
                      <td
                        data-label="Download"
                        className="border-b border-[var(--hairline)] px-4 py-3.5 text-right"
                      >
                        <a
                          href={asset.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Download ${asset.name}`}
                          className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)] hover:text-[var(--ink-strong)]"
                        >
                          <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Get</span>
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </SectionShell>
      )}
    </div>
  );
}
