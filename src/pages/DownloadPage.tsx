import { ArrowDownToLine, ExternalLink, ShieldCheck } from 'lucide-react';
import { DownloadSection } from '../components/DownloadSection';
import { SectionEyebrow, SectionShell } from '../components/SectionShell';
import type { LiveGitHubRelease } from '../utils/githubReleases';
import { GITHUB_RELEASE_URL, RELEASE_VERSION, SHA256SUMS_URL, type DetectedEnvironment } from '../utils/osDetect';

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
  const version = latestRelease.version || RELEASE_VERSION;
  const releaseUrl = latestRelease.htmlUrl || GITHUB_RELEASE_URL;
  const sumsUrl = latestRelease.checksumsUrl || SHA256SUMS_URL;

  return (
    <div className="pt-[52px]">
      <DownloadSection
        env={env}
        liveRelease={latestRelease}
        onNavigateReleases={onNavigateReleases}
      />

      {latestRelease.assets.length > 0 && (
        <SectionShell id="all-release-assets" rulerLabel="ASSETS">
          <SectionEyebrow
            index="02"
            label="Complete Asset Matrix"
            annotation={`${isLive ? 'Live from GitHub API' : 'Synced Manifest'} · v${version} (${latestRelease.assets.length} files)`}
          />

          <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[var(--ink-strong)]">
                  Every signed binary &amp; archive in v{version}
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-muted)]">
                  Includes Apple Silicon + Intel universal bundles, Linux AppImage/DEB/RPM, Windows
                  MSI/EXE/ZIP, and SHA256SUMS.txt.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href={sumsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[var(--hairline-strong)] bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--ink-strong)] hover:border-[var(--accent)] transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                  <span>SHA256SUMS.txt</span>
                </a>
                <a
                  href={releaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--surface)] px-4 py-2 font-mono text-xs text-[var(--ink-muted)] hover:text-[var(--ink-strong)] transition-colors"
                >
                  <span>GitHub Release</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="overflow-x-auto border border-[var(--hairline)] bg-[var(--surface)]">
              <table className="w-full min-w-[740px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--hairline)] bg-[var(--surface-sunken)] font-mono text-[11px] text-[var(--ink-faint)] uppercase">
                    <th className="px-4 py-3 font-medium">Artifact</th>
                    <th className="px-4 py-3 font-medium">Platform</th>
                    <th className="px-4 py-3 font-medium">Arch</th>
                    <th className="px-4 py-3 font-medium">Size</th>
                    <th className="px-4 py-3 font-medium">SHA-256 Digest</th>
                    <th className="px-4 py-3 font-medium text-right">Download</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  {latestRelease.assets.map((asset) => (
                    <tr
                      key={asset.name}
                      className="transition-colors hover:bg-[var(--surface-elevated)]/50"
                    >
                      <td className="px-4 py-3.5 font-mono font-medium text-[var(--ink-strong)]">
                        {asset.name}
                      </td>
                      <td className="px-4 py-3.5 font-mono uppercase text-[var(--ink-muted)]">
                        {asset.platform}
                      </td>
                      <td className="px-4 py-3.5 font-mono uppercase text-[var(--ink-muted)]">
                        {asset.arch}
                      </td>
                      <td className="px-4 py-3.5 font-mono tabular-nums text-[var(--ink)]">
                        {asset.sizeMb}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-[var(--ink-faint)]">
                        {asset.sha256 ? `${asset.sha256.slice(0, 16)}…` : 'See SHA256SUMS.txt'}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <a
                          href={asset.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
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
