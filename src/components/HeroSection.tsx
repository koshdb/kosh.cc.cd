import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownToLine, ArrowRight, Check, Copy, Terminal } from 'lucide-react';
import {
  DATABASE_ENGINES,
  getDatabaseEngineById,
  type EngineId,
} from '../utils/databaseEngines';
import {
  RELEASE_CATALOG,
  RELEASE_VERSION,
  getPrimaryArtifact,
  type DetectedEnvironment,
} from '../utils/osDetect';
import type { LiveGitHubRelease } from '../utils/githubReleases';
import { prefersReducedMotion, supportsWebGL2 } from '../utils/webglDetect';
import { DatabaseEngineIcon } from './DatabaseIcons';
import { HeroWordmark } from './HeroWordmark';

const HeroShaderCanvas = lazy(() => import('./HeroShaderCanvas').then(m => ({ default: m.HeroShaderCanvas })));

interface HeroSectionProps {
  env: DetectedEnvironment;
  liveRelease?: LiveGitHubRelease;
  onJumpToDownload: () => void;
  onSelectEngine?: (engineId: EngineId) => void;
}

export function HeroSection({
  env,
  liveRelease,
  onJumpToDownload,
  onSelectEngine,
}: HeroSectionProps) {
  const [loadShader, setLoadShader] = useState(false);
  useEffect(() => setLoadShader(supportsWebGL2()), []);
  const [copiedCli, setCopiedCli] = useState(false);
  const [featuredEngineId, setFeaturedEngineId] = useState<EngineId>('postgresql');
  const reducedMotion = prefersReducedMotion();

  const activeVersion = liveRelease?.version ?? RELEASE_VERSION;
  const basePrimary = getPrimaryArtifact(env.os, env.arch);
  const updatedPrimaryName = basePrimary.filename.replace(RELEASE_VERSION, activeVersion);
  const livePrimaryAsset = liveRelease?.assets.find((a) => a.name === updatedPrimaryName);
  const primaryArtifact = livePrimaryAsset
    ? {
        ...basePrimary,
        filename: livePrimaryAsset.name,
        sizeMb: livePrimaryAsset.sizeMb,
        downloadPath: livePrimaryAsset.downloadUrl,
      }
    : basePrimary;
  const primaryCommand = RELEASE_CATALOG[env.os].packageManagers[0];
  const featuredEngine = getDatabaseEngineById(featuredEngineId);

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard.writeText(primaryCommand.command);
    } catch {
      // Clipboard fallback
    }
    setCopiedCli(true);
    window.setTimeout(() => setCopiedCli(false), 1800);
  };

  return (
    <section
      id="top"
      data-section="top"
      data-label="KOSH"
      data-hero-section="true"
      className="relative flex min-h-[100svh] flex-col overflow-x-clip bg-[var(--canvas)] pt-[52px]"
    >
      {loadShader && <Suspense fallback={null}><HeroShaderCanvas /></Suspense>}

      {/* Editorial vertical architectural datum rails on desktop edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:flex absolute left-6 top-1/2 -translate-y-1/2 z-10 flex-col items-center gap-4 text-[10px] font-mono tracking-[0.22em] text-[var(--ink-faint)] uppercase"
      >
        <span className="h-12 w-px bg-[var(--hairline)]" />
        <span className="vertical-rail-text">
          <span className="text-[var(--accent)]">RUST // GPUI</span> · NATIVE DESKTOP IDE
        </span>
        <span className="h-12 w-px bg-[var(--hairline)]" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none hidden xl:flex absolute right-20 top-1/2 -translate-y-1/2 z-10 flex-col items-center gap-4 text-[10px] font-mono tracking-[0.22em] text-[var(--ink-faint)] uppercase"
      >
        <span className="h-12 w-px bg-[var(--hairline)]" />
        <span className="vertical-rail-text-cw">
          11 ENGINES · <span className="text-[var(--success)]">v{activeVersion}</span>
        </span>
        <span className="h-12 w-px bg-[var(--hairline)]" />
      </div>

      {/* Bottom fade smoothly joining hero stage into first framed section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
        style={{
          background:
            'linear-gradient(to top, var(--canvas) 0%, var(--hero-scrim-mid) 55%, transparent 100%)',
        }}
      />

      {/* Centered, uncrowded Poster Stage */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col items-center justify-center px-6 py-10 sm:px-10 sm:py-14">
        <div
          data-reveal-group
          className="relative flex w-full max-w-[900px] flex-col items-center text-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-12 -inset-y-10 z-0"
            style={{
              background:
                'radial-gradient(closest-side, var(--hero-scrim-inner) 48%, var(--hero-scrim-mid) 78%, transparent 100%)',
            }}
          />

          <div className="relative z-10 flex w-full flex-col items-center">
            <HeroWordmark />

            <h1
              data-reveal
              className="mt-5 font-display font-semibold tracking-[-0.03em] text-[var(--ink-strong)] sm:mt-6"
              style={{ fontSize: 'clamp(1.5rem, 2.75vw, 2.35rem)', lineHeight: 1.12 }}
            >
              Eleven database engines.{' '}
              <span className="text-[var(--accent)]">One native Rust IDE.</span>
            </h1>

            <p
              data-reveal
              className="mt-3.5 max-w-[60ch] text-sm sm:text-base leading-[1.65] text-[var(--ink-muted)]"
            >
              Open-source GPU-rendered database workbench for PostgreSQL, MySQL, MariaDB, SQLite,
              libSQL, DuckDB, MongoDB, Redis, Valkey, ClickHouse, and SQL Server—with no browser
              runtime overhead.
            </p>

            {/* Primary OS Action + Secondary Action */}
            <div
              data-reveal
              className="mt-7 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center"
            >
              <a
                href={primaryArtifact.downloadPath}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="hero-primary-download"
                className="inline-flex w-full sm:w-auto min-h-[46px] items-center justify-between rounded-none bg-[var(--cta-bg)] font-mono text-xs font-semibold text-[var(--cta-ink)] transition-all duration-150 hover:bg-[var(--cta-hover)] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span className="inline-flex min-w-0 items-center gap-2.5 px-5 py-3">
                  <ArrowDownToLine
                    className="h-4 w-4 shrink-0 text-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    Download for {env.osLabel} ({env.archLabel})
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex h-full shrink-0 items-center border-l border-current/20 px-3.5 opacity-75"
                >
                  {primaryArtifact.sizeMb}
                </span>
              </a>

              <button
                type="button"
                onClick={onJumpToDownload}
                className="inline-flex w-full sm:w-auto min-h-[46px] items-center justify-center gap-2 rounded-none border border-[var(--hairline-strong)] bg-[var(--surface)]/90 px-5 py-3 font-mono text-xs font-medium text-[var(--ink-strong)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-elevated)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                <span>All platforms &amp; checksums</span>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              </button>
            </div>

            {/* Copyable CLI installer bar */}
            <div
              data-reveal
              className="mt-4 flex w-full max-w-[490px] items-center justify-between gap-3 webgl-hud-surface px-3.5 py-2 text-xs"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
                <Terminal className="h-3.5 w-3.5 shrink-0 text-[var(--success)]" aria-hidden="true" />
                <code className="font-mono text-[var(--ink)] select-all whitespace-nowrap">
                  {primaryCommand.command}
                </code>
              </div>
              <button
                type="button"
                onClick={handleCopyCommand}
                aria-label="Copy install command"
                className="inline-flex shrink-0 items-center gap-1.5 border border-[var(--hairline)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--ink-strong)] transition-colors hover:border-[var(--hairline-strong)] hover:bg-[var(--surface-elevated)] whitespace-nowrap cursor-pointer"
              >
                {copiedCli ? (
                  <>
                    <Check className="h-3 w-3 text-[var(--success)]" aria-hidden="true" />
                    <span className="text-[var(--success)]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Spacious 11-engine interactive selector */}
            <div data-reveal className="mt-7 w-full max-w-[840px]">
              <div
                role="group"
                aria-label="Supported database engines"
                className="flex flex-wrap items-center justify-center gap-x-5 gap-y-4 sm:gap-x-7 py-2"
              >
                {DATABASE_ENGINES.map((engine, idx) => {
                  const active = engine.id === featuredEngineId;
                  const waveDelay = idx * 0.25;
                  return (
                    <motion.button
                      key={engine.id}
                      type="button"
                      animate={
                        reducedMotion
                          ? undefined
                          : {
                              y: [idx % 2 === 0 ? -3 : 3, idx % 2 === 0 ? 3 : -3, idx % 2 === 0 ? -3 : 3],
                            }
                      }
                      transition={
                        reducedMotion
                          ? undefined
                          : {
                              duration: 3.8 + (idx % 3) * 0.5,
                              repeat: Infinity,
                              ease: 'easeInOut',
                              delay: waveDelay,
                            }
                      }
                      onMouseEnter={() => setFeaturedEngineId(engine.id)}
                      onFocus={() => setFeaturedEngineId(engine.id)}
                      onClick={() => {
                        setFeaturedEngineId(engine.id);
                        onSelectEngine?.(engine.id);
                      }}
                      aria-pressed={active}
                      className="group relative flex flex-col items-center justify-center gap-1.5 px-2 py-1 bg-transparent border-0 text-[var(--ink-strong)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                    >
                      <span
                        className="relative flex items-center justify-center transition-transform duration-200 group-hover:-translate-y-1 group-hover:scale-120"
                        style={{
                          filter: active
                            ? 'drop-shadow(0 0 10px rgba(91, 124, 250, 0.55))'
                            : undefined,
                        }}
                      >
                        <DatabaseEngineIcon
                          id={engine.id}
                          className={`transition-all duration-200 ${
                            active
                              ? 'h-6 w-6 sm:h-7 sm:w-7 scale-110'
                              : 'h-5 w-5 sm:h-6 sm:w-6 opacity-85 group-hover:opacity-100'
                          }`}
                        />
                      </span>
                      <span
                        className={`font-mono text-[10.5px] leading-none transition-colors ${
                          active
                            ? 'text-[var(--ink-strong)] font-semibold'
                            : 'text-[var(--ink-muted)] group-hover:text-[var(--ink-strong)]'
                        }`}
                      >
                        {engine.shortName}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-0.5 w-3.5 transition-all duration-200 ${
                          active ? 'bg-[var(--accent)] opacity-100 scale-x-100' : 'bg-transparent opacity-0 scale-x-0'
                        }`}
                      />
                    </motion.button>
                  );
                })}
              </div>

              <div
                data-testid="hero-engine-readout"
                className="mx-auto mt-2 flex max-w-[680px] flex-wrap items-center justify-center gap-x-3 gap-y-1.5 border-t border-[var(--hairline)] pt-3 font-mono text-[11px] text-[var(--ink-muted)]"
              >
                <span className="font-semibold text-[var(--ink-strong)]">{featuredEngine.name}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate text-[var(--ink)]">{featuredEngine.wireProtocol}</span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span className="hidden sm:inline text-[var(--success)] tabular-nums">
                  {featuredEngine.rustCrate}
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onSelectEngine?.(featuredEngine.id)}
                  className="inline-flex items-center gap-1 text-[var(--accent)] hover:text-[var(--ink-strong)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Inspect driver</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div
              data-reveal
              className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 font-mono text-[11px] text-[var(--ink-muted)]"
            >
              <span className="tabular-nums text-[var(--ink-strong)]">
                {liveRelease?.prerelease ? `v${activeVersion} Beta` : `v${activeVersion}`}
              </span>
              <span aria-hidden="true">·</span>
              <span>Rust + GPUI native</span>
              <span aria-hidden="true">·</span>
              <span>19 monitor themes</span>
              <span aria-hidden="true">·</span>
              <span>Local-first</span>
              <span aria-hidden="true">·</span>
              <span>Apache-2.0</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
