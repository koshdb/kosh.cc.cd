import { includedMessage } from '../utils/osDetect';
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { ArrowDownToLine, ArrowRight, Check, Copy, ExternalLink, ShieldCheck, Terminal, X } from 'lucide-react';
import {
  RELEASE_CATALOG,
  RELEASE_VERSION,
  SHA256SUMS_URL,
  GITHUB_RELEASE_URL,
  getArtifactsForSelection,
  getPackageManagers,
  type DetectedEnvironment,
  type DownloadArtifact,
  type TargetArch,
  type TargetOS,
} from '../utils/osDetect';
import { PACKAGE_REGISTRIES } from '../utils/registries';
import type { LiveGitHubRelease } from '../utils/githubReleases';
import { KoshAppIcon } from './KoshBrand';
import { SectionEyebrow, SectionShell } from './SectionShell';

interface DownloadSectionProps {
  env: DetectedEnvironment;
  liveRelease?: LiveGitHubRelease;
  onNavigateReleases?: () => void;
  onNavigateRegistries?: () => void;
}

const OS_TABS: { id: TargetOS; label: string }[] = [
  { id: 'macos', label: 'macOS' },
  { id: 'linux', label: 'Linux' },
  { id: 'windows', label: 'Windows' },
];

export function DownloadSection({
  env,
  liveRelease,
  onNavigateReleases,
  onNavigateRegistries,
}: DownloadSectionProps) {
  const [selectedOs, setSelectedOs] = useState<TargetOS>(env.os);
  const [selectedArch, setSelectedArch] = useState<TargetArch>(env.arch);
  const [selectedPmIndex, setSelectedPmIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [inspectArtifact, setInspectArtifact] = useState<DownloadArtifact | null>(null);
  const [userOverrodeOs, setUserOverrodeOs] = useState(false);

  const [artifactListRef] = useAutoAnimate<HTMLDivElement>({ duration: 220 });
  const [pmBoxRef] = useAutoAnimate<HTMLDivElement>({ duration: 180 });
  const osTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pmTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!userOverrodeOs) {
      setSelectedOs(env.os);
      setSelectedArch(env.arch);
    }
  }, [env.os, env.arch, userOverrodeOs]);

  useEffect(() => {
    if (!inspectArtifact) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectArtifact(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inspectArtifact]);

  const activeVersion = liveRelease?.version ?? RELEASE_VERSION;
  const isPrerelease = liveRelease?.prerelease ?? false;
  const activeReleaseUrl = liveRelease?.htmlUrl ?? GITHUB_RELEASE_URL;
  const activeSumsUrl = liveRelease?.checksumsUrl ?? SHA256SUMS_URL;

  const platform = RELEASE_CATALOG[selectedOs];
  const baseArtifacts = getArtifactsForSelection(selectedOs, selectedArch);
  const artifacts = baseArtifacts.map((artifact) => {
    const updatedName = artifact.filename.replace(RELEASE_VERSION, activeVersion);
    const liveMatch = liveRelease?.assets.find((a) => a.name === updatedName);
    if (!liveMatch) return artifact;
    return {
      ...artifact,
      filename: liveMatch.name,
      sizeMb: liveMatch.sizeMb,
      sha256: liveMatch.sha256 ?? (liveMatch.name === artifact.filename
        ? artifact.sha256 : 'See SHA256SUMS.txt for this release'),
      downloadPath: liveMatch.downloadUrl,
    };
  });
  const packageManagers = getPackageManagers(selectedOs, selectedArch);
  const activePm = packageManagers[selectedPmIndex] || packageManagers[0];

  const handleSelectOs = (os: TargetOS) => {
    setUserOverrodeOs(true);
    setSelectedOs(os);
    setSelectedPmIndex(0);
    setSelectedArch(os === 'macos' ? 'arm64' : 'x64');
  };

  const handleOsKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (index + 1) % OS_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + OS_TABS.length) % OS_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = OS_TABS.length - 1;
    if (nextIdx === -1) return;
    e.preventDefault();
    handleSelectOs(OS_TABS[nextIdx].id);
    osTabRefs.current[nextIdx]?.focus();
  };

  const handlePmKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = packageManagers.length;
    if (count === 0) return;
    let nextIdx = -1;
    if (e.key === 'ArrowRight') nextIdx = (index + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;
    if (nextIdx === -1) return;
    e.preventDefault();
    setSelectedPmIndex(nextIdx);
    pmTabRefs.current[nextIdx]?.focus();
  };

  const handleCopy = async (text: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setLiveAnnouncement(`Copied ${label} to clipboard.`);
    } catch {
      setLiveAnnouncement(`Clipboard unavailable. Select and copy the ${label} manually.`);
      return;
    }
    setCopiedId(key);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const verifyCmd = inspectArtifact
    ? inspectArtifact.os === 'windows'
      ? `Get-FileHash .\\${inspectArtifact.filename} -Algorithm SHA256`
      : `shasum -a 256 ${inspectArtifact.filename}`
    : '';

  return (
    <SectionShell id="download" rulerLabel="DOWNLOAD">
      <SectionEyebrow
        index="09"
        label="Available Everywhere"
        annotation={`${isPrerelease ? 'Beta ' : ''}v${activeVersion} · macOS, Linux & Windows installers`}
      />

      <div className="border-b border-[var(--hairline)] bg-[var(--surface-sunken)]/85 px-6 pt-16 pb-14 text-center sm:px-10 md:pt-20 md:pb-16 lg:px-12">
        <KoshAppIcon className="mx-auto mb-5 h-16 w-16 drop-shadow-[0_14px_30px_rgba(11,18,32,0.45)]" />
        <p className="hud-label text-[var(--ink-faint)]">
          Open source · Apache-2.0 · {isPrerelease ? 'Beta Release' : 'Stable Release'}
        </p>
        <h2
          data-reveal
          className="mx-auto mt-5 max-w-4xl font-display text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-[var(--ink-strong)] sm:text-5xl md:text-6xl"
        >
          Query <span className="italic font-normal text-[var(--accent)]">native</span>, everywhere.
        </h2>
        <p data-reveal className="mx-auto mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
          Auto-detected installer for{' '}
          <span className="font-medium text-[var(--ink-strong)]">
            {env.osLabel} ({env.archLabel})
          </span>
          . {includedMessage(activeVersion)} Add other drivers when you connect.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <div className="max-w-full overflow-x-auto">
            <div
              className="inline-flex items-center border border-[var(--hairline-strong)] bg-[var(--canvas)]"
              role="tablist"
              aria-label="Target operating system"
            >
              {OS_TABS.map((tab, idx) => {
                const selected = selectedOs === tab.id;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      osTabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => handleSelectOs(tab.id)}
                    onKeyDown={(e) => handleOsKeyDown(e, idx)}
                    className={`kosh-tab px-4 py-2 font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer border-r last:border-r-0 border-[var(--hairline)] ${
                      selected
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="max-w-full overflow-x-auto">
            <div
              className="inline-flex items-center border border-[var(--hairline-strong)] bg-[var(--canvas)]"
              role="group"
              aria-label="CPU architecture"
            >
              {(['arm64', 'x64'] as TargetArch[]).map((arch) => {
                const selected = selectedArch === arch;
                const label =
                  selectedOs === 'macos'
                    ? arch === 'arm64'
                      ? 'Apple Silicon'
                      : 'Intel x64'
                    : arch === 'arm64'
                      ? 'ARM64'
                      : 'x86_64';
                return (
                  <button
                    key={arch}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setUserOverrodeOs(true);
                      setCopiedId(null);
                      setSelectedArch(arch);
                    }}
                    className={`px-3.5 py-2 font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer border-r last:border-r-0 border-[var(--hairline)] ${
                      selected
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--hairline)] py-4 font-mono text-xs text-[var(--ink-muted)]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-[var(--ink-strong)]">{platform.name} Target</span>
            <span aria-hidden="true">/</span>
            <span>GPU Backend: {platform.gpuApi}</span>
            <span aria-hidden="true">/</span>
            <span>Windowing: {platform.windowing}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {onNavigateReleases && (
              <a
                href="/releases"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateReleases();
                }}
                className="text-[var(--ink-strong)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
              >
                Release Notes (v{activeVersion})
              </a>
            )}
            <a
              href={activeSumsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--accent)] hover:text-[var(--ink-strong)] transition-colors whitespace-nowrap shrink-0"
            >
              Download SHA256SUMS.txt
            </a>
          </div>
        </div>

        <div
          ref={artifactListRef}
          data-testid="download-artifact-grid"
          className={`relative grid grid-cols-1 gap-5 ${artifacts.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}
        >
          {artifacts.map((artifact) => {
            const isRecommended = artifact.arch === selectedArch && artifact.primary;
            return (
              <div
                key={artifact.id}
                className={`flex flex-col justify-between border p-7 sm:p-8 transition-colors ${
                  isRecommended
                    ? 'border-[var(--accent)] bg-[var(--surface-elevated)]'
                    : 'border-[var(--hairline)] bg-[var(--surface)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono text-xs text-[var(--ink-faint)] mb-3">
                    <span className="uppercase text-[var(--ink-strong)]">{artifact.os === 'macos' ? 'Universal' : artifact.arch}</span>
                    {isRecommended && (
                      <span className="text-[var(--success)] font-semibold">Recommended</span>
                    )}
                  </div>

                  <h3 className="text-lg font-semibold text-[var(--ink-strong)]">{artifact.format}</h3>
                  <p className="mt-1.5 font-mono text-xs text-[var(--ink-muted)] break-all">
                    {artifact.filename}
                  </p>

                  <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--hairline)] pt-4 text-xs">
                    <div>
                      <dt className="font-mono text-[11px] text-[var(--ink-faint)]">Size</dt>
                      <dd className="mt-0.5 font-mono text-[var(--ink-strong)] tabular-nums">
                        {artifact.sizeMb}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-mono text-[11px] text-[var(--ink-faint)]">Graphics API</dt>
                      <dd className="mt-0.5 font-mono text-[var(--ink-strong)]">
                        {artifact.gpuBackend}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="font-mono text-[11px] text-[var(--ink-faint)]">Compatibility</dt>
                      <dd className="mt-0.5 text-[var(--ink-muted)]">{artifact.minOsVersion}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-7 flex items-center gap-2.5 pt-2">
                  <a
                    href={artifact.downloadPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex flex-1 min-h-[42px] items-center justify-center gap-2 px-4 py-2 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isRecommended
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] hover:bg-[var(--cta-hover)]'
                        : 'border border-[var(--hairline-strong)] bg-[var(--canvas)] text-[var(--ink-strong)] hover:border-[var(--accent)]'
                    }`}
                  >
                    <ArrowDownToLine
                      className={`h-3.5 w-3.5 ${isRecommended ? 'text-[var(--accent)]' : 'text-current'}`}
                      aria-hidden="true"
                    />
                    <span>Download</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setInspectArtifact(artifact)}
                    aria-label={`Verify SHA-256 checksum for ${artifact.filename}`}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2 font-mono text-xs font-medium text-[var(--ink)] hover:border-[var(--hairline-strong)] hover:text-[var(--ink-strong)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                    <span>SHA-256</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <p className="sr-only" aria-live="polite">
          {liveAnnouncement}
        </p>

        <div className="mt-10 border border-[var(--hairline)] bg-[var(--surface)] p-7 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3 className="text-base font-semibold text-[var(--ink-strong)]">
                  Install via CLI or Cargo ({platform.name})
                </h3>
                {activePm.status && (
                  <span className="border border-[var(--hairline-strong)] bg-[var(--canvas)] px-2 py-0.5 font-mono text-[10px] text-[var(--accent)]">
                    {activePm.status}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">
                {activePm.note}{' '}
                {activePm.registryUrl && (
                  <a
                    href={activePm.registryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[var(--accent)] hover:text-[var(--ink-strong)] underline"
                  >
                    <span>{activePm.registryLabel ?? 'Open Registry'}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </p>
            </div>

            <div
              className="flex max-w-full overflow-x-auto items-center border border-[var(--hairline)] bg-[var(--canvas)]"
              role="tablist"
              aria-label="Package managers"
            >
              {packageManagers.map((pm, idx) => {
                const selected = idx === selectedPmIndex;
                return (
                  <button
                    key={pm.id}
                    ref={(el) => {
                      pmTabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setSelectedPmIndex(idx)}
                    onKeyDown={(e) => handlePmKeyDown(e, idx)}
                    className={`kosh-tab px-3.5 py-2 font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer border-r last:border-r-0 border-[var(--hairline)] ${
                      selected
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
                    }`}
                  >
                    {pm.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            ref={pmBoxRef}
            className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border border-[var(--hairline)] bg-[var(--code-bg)] px-4 py-3.5"
          >
            <div className="flex items-center gap-2.5 overflow-x-auto">
              <Terminal className="h-4 w-4 text-[var(--success)] shrink-0" aria-hidden="true" />
              <code
                key={activePm.command}
                data-testid="package-manager-command"
                className="font-mono text-sm text-[var(--ink-strong)] select-all whitespace-pre-wrap [overflow-wrap:anywhere]"
              >
                {activePm.command}
              </code>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(activePm.command, activePm.id, `${activePm.label} command`)}
              aria-label={`Copy ${activePm.label} command`}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 border border-[var(--hairline)] bg-[var(--surface)] px-3.5 py-2 font-mono text-xs font-medium text-[var(--ink-strong)] hover:border-[var(--hairline-strong)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedId === activePm.id ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                  <span className="text-[var(--success)]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy command</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-6 border-t border-[var(--hairline)] pt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="hud-label text-[var(--ink-faint)]">
                Official Package Registries &amp; Repositories ({PACKAGE_REGISTRIES.length})
              </p>
              {onNavigateRegistries && (
                <a
                  href="/download#registries"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateRegistries();
                  }}
                  className="inline-flex items-center gap-1 font-mono text-xs text-[var(--accent)] hover:text-[var(--ink-strong)] transition-colors"
                >
                  <span>Full registry matrix &amp; package IDs</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {PACKAGE_REGISTRIES.map((reg) => (
                <a
                  key={reg.id}
                  href={reg.primaryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] max-w-full items-center gap-1.5 border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-1.5 font-mono text-xs text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--ink-strong)] transition-colors sm:whitespace-nowrap"
                >
                  <span className="font-semibold text-[var(--ink-strong)]">{reg.name}</span>
                  <span className="text-[var(--ink-faint)]">·</span>
                  <span
                    className={
                      reg.status === 'live'
                        ? 'text-[var(--success)]'
                        : reg.status === 'pr-open'
                          ? 'text-[var(--accent)]'
                          : 'text-[var(--ink-muted)]'
                    }
                  >
                    {reg.statusLabel}
                  </span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {inspectArtifact && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checksum-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--canvas)]/82 backdrop-blur-sm p-4"
          onClick={() => setInspectArtifact(null)}
        >
          <div
            className="glass-panel relative w-full max-w-xl p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <KoshAppIcon className="h-10 w-10 shrink-0" />
                <div>
                  <p className="font-mono text-xs text-[var(--success)]">Release Verification</p>
                  <h3
                    id="checksum-dialog-title"
                    className="mt-1 font-mono text-base font-semibold text-[var(--ink-strong)]"
                  >
                    {inspectArtifact.filename}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectArtifact(null)}
                aria-label="Close checksum dialog"
                className="inline-flex h-9 w-9 items-center justify-center border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-strong)] hover:border-[var(--hairline-strong)] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <div className="font-mono text-xs text-[var(--ink-faint)] mb-1.5">SHA-256 Digest</div>
                <div className="border border-[var(--hairline)] bg-[var(--code-bg)] p-3 font-mono text-xs text-[var(--ink-strong)] break-all select-all">
                  {inspectArtifact.sha256}
                </div>
              </div>

              <div>
                <div className="font-mono text-xs text-[var(--ink-faint)] mb-1.5">Verify locally</div>
                <div className="flex items-center justify-between gap-3 border border-[var(--hairline)] bg-[var(--code-bg)] p-3">
                  <code className="font-mono text-xs text-[var(--ink)] overflow-x-auto whitespace-nowrap">
                    {verifyCmd}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy(verifyCmd, 'verify-cmd', 'SHA-256 verification command')}
                    className="inline-flex items-center gap-1 border border-[var(--hairline)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--ink-strong)] hover:border-[var(--hairline-strong)] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === 'verify-cmd' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-4 font-mono text-xs text-[var(--ink-faint)]">
              <span>Release · v{activeVersion}</span>
              <a
                href={activeSumsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] hover:text-[var(--ink-strong)] transition-colors"
              >
                Full SHA256SUMS.txt
              </a>
            </div>
            <div className="mt-2 font-mono text-[11px] text-[var(--ink-faint)]">
              Release page:{' '}
              <a
                href={activeReleaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--ink-muted)] hover:text-[var(--ink-strong)] underline"
              >
                {activeReleaseUrl}
              </a>
            </div>
          </div>
        </div>
      )}
    </SectionShell>
  );
}
