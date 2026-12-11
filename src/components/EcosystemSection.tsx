import { useState } from 'react';
import {
  ArrowRight,
  Box,
  Check,
  Copy,
  Cpu,
  Layers,
  Monitor,
  Network,
  Sparkles,
  Terminal,
  Type,
} from 'lucide-react';
import { SectionEyebrow, SectionShell } from './SectionShell';

interface CrateSpec {
  id: string;
  index: string;
  name: string;
  role: string;
  summary: string;
  subsystem: string;
  pathLabel: string;
  cargoLine: string;
  accent: string;
  icon: typeof Box;
}

const CAPABILITY_ITEMS = [
  'PostgreSQL Native Wire',
  'MySQL & MariaDB Async',
  'MongoDB Collection $jsonSchema',
  'ClickHouse Columnar Blocks',
  'DuckDB Bundled OLAP',
  'SQLite & libSQL / Turso',
  'Redis & Valkey Keyspaces',
  'SQL Server Native TDS',
  '19 Dark, Light & OLED Themes',
  'Bundled IBM Plex Sans + Lilex',
  'In-App Auto-Updater & Release Notes',
  'Pure-Rust Rhai Extension Host',
];

const CORE_CRATES: CrateSpec[] = [
  {
    id: 'database-domain',
    index: '01',
    name: 'database-domain',
    role: 'Canonical Types, SQL AST & DDL',
    summary:
      'Shared value model, connection profile validation, sqlparser syntax checking, and engine-aware SQL / MongoDB / Redis DDL generation.',
    subsystem: 'Domain Model',
    pathLabel: 'crates/database-domain',
    cargoLine: 'database-domain = { git = "https://github.com/koshdb/kosh" }',
    accent: 'text-[var(--accent)]',
    icon: Layers,
  },
  {
    id: 'driver-plugin-sdk',
    index: '02',
    name: 'driver-plugin-sdk',
    role: 'Unified Async Session Contract',
    summary:
      'Defines the async DatabaseSession trait so SQL, document, columnar, and key-value backends share one clean query, mutation, and catalog API.',
    subsystem: 'Driver ABI',
    pathLabel: 'crates/driver-plugin-sdk',
    cargoLine: 'driver-plugin-sdk = { git = "https://github.com/koshdb/kosh" }',
    accent: 'text-[var(--warning)]',
    icon: Sparkles,
  },
  {
    id: 'database-drivers',
    index: '03',
    name: 'database-drivers',
    role: '11 Built-In Database Backends',
    summary:
      'Bundles tokio-postgres, mysql_async, mongodb, clickhouse, duckdb, rusqlite, libsql, redis, and tiberius with bounded single-connection pools, timeouts, and rustls TLS.',
    subsystem: 'Wire Drivers',
    pathLabel: 'crates/database-drivers',
    cargoLine: 'database-drivers = { git = "https://github.com/koshdb/kosh" }',
    accent: 'text-[var(--success)]',
    icon: Network,
  },
  {
    id: 'extension-runtime',
    index: '04',
    name: 'extension-runtime',
    role: 'Themes, Prefs, Scaffolding & Rhai Sandbox',
    summary:
      'Loads preferences, per-type grid colors, keymaps, 19 Dark/Light/OLED display themes, 1-click extension scaffolding, and bounded Rhai scripts (100k ops cap).',
    subsystem: 'Extensibility',
    pathLabel: 'crates/extension-runtime',
    cargoLine: 'extension-runtime = { git = "https://github.com/koshdb/kosh" }',
    accent: 'text-[var(--ink-strong)]',
    icon: Box,
  },
  {
    id: 'ui-components',
    index: '05',
    name: 'ui-components',
    role: 'Custom GPUI Dock & Component Kit',
    summary:
      'Implements the dockable split/tab compositor, custom painted tab curves, command palette, virtualized scrollable panes, adaptive controls, and inputs.',
    subsystem: 'GPUI Kit',
    pathLabel: 'crates/user-interface/components',
    cargoLine: 'ui-components = { git = "https://github.com/koshdb/kosh" }',
    accent: 'text-[var(--success)]',
    icon: Monitor,
  },
  {
    id: 'ui-assets',
    index: '06',
    name: 'ui-assets',
    role: 'Vector Icons & Bundled Typefaces',
    summary:
      'Embeds vector SVG icons and Zed open-source fonts (IBM Plex Sans & Lilex) so every UI panel renders crisply on low-DPI and Retina displays.',
    subsystem: 'SVG + Fonts',
    pathLabel: 'crates/user-interface/assets',
    cargoLine: 'ui-assets = { git = "https://github.com/koshdb/kosh" }',
    accent: 'text-[var(--accent)]',
    icon: Type,
  },
  {
    id: 'desktop-application',
    index: '07',
    name: 'desktop-application',
    role: 'Desktop IDE Binary, Updater & Diagnostics',
    summary:
      'Ties Explorer trees, typed DataGrid relation jump, cell inspector, Customize Studio, auto-updater with release notes, and local crash diagnostics into the kosh binary.',
    subsystem: 'Desktop App',
    pathLabel: 'crates/desktop-application',
    cargoLine: 'cargo install --git https://github.com/koshdb/kosh desktop-application --locked',
    accent: 'text-[var(--ink-strong)]',
    icon: Cpu,
  },
];

interface EcosystemSectionProps {
  onJumpToDownload: () => void;
}

export function EcosystemSection({ onJumpToDownload }: EcosystemSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(CORE_CRATES[0].id);
  const [copiedCargo, setCopiedCargo] = useState(false);

  const selectedCrate = CORE_CRATES.find((c) => c.id === selectedId) || CORE_CRATES[0];

  const handleCopyCargo = async () => {
    try {
      await navigator.clipboard.writeText(selectedCrate.cargoLine);
    } catch {
      // Clipboard fallback
    }
    setCopiedCargo(true);
    window.setTimeout(() => setCopiedCargo(false), 1600);
  };

  return (
    <SectionShell id="crates" rulerLabel="CRATES">
      <SectionEyebrow
        index="05"
        label="Workspace Crates"
        annotation="7 modular Rust crates · Open-source Apache-2.0"
      />

      <div className="border-b border-[var(--hairline)] bg-[var(--surface-sunken)] py-4">
        <div className="marquee" aria-label="Supported native subsystems">
          {[0, 1].map((dup) => (
            <div key={dup} aria-hidden={dup === 1} className="marquee-track items-center gap-6 px-3">
              {CAPABILITY_ITEMS.map((item) => (
                <span
                  key={`${dup}-${item}`}
                  className="hud-label flex items-center gap-6 text-[var(--ink-muted)] hover:text-[var(--ink-strong)] transition-colors whitespace-nowrap"
                >
                  <span>{item}</span>
                  <span className="text-[var(--hairline-strong)]" aria-hidden="true">
                    /
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="px-6 py-20 sm:px-10 md:py-24 lg:px-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              data-reveal
              className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-strong)] sm:text-4xl lg:text-[44px] lg:leading-[1.08]"
            >
              Seven workspace crates.{' '}
              <span className="italic font-normal text-[var(--accent)]">All auditable</span> in Rust.
            </h2>
            <p data-reveal className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
              Clean boundaries separate drivers, domain schemas, GPUI UI widgets, and Rhai
              extensibility. Inspect any crate below or build from source.
            </p>
          </div>

          <div className="flex w-full max-w-xl items-center justify-between gap-2 border border-[var(--hairline)] bg-[var(--surface)] px-4 py-2.5 lg:w-auto">
            <div className="flex items-center gap-2 overflow-x-auto">
              <Terminal className="h-3.5 w-3.5 text-[var(--success)] shrink-0" aria-hidden="true" />
              <code className="font-mono text-xs text-[var(--ink-strong)] select-all whitespace-nowrap">
                {selectedCrate.cargoLine}
              </code>
            </div>
            <button
              type="button"
              onClick={handleCopyCargo}
              className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--canvas)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--ink-strong)] hover:border-[var(--hairline-strong)] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedCargo ? (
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
        </div>

        <div
          data-reveal-group
          className="mt-10 grid gap-4 sm:gap-5 sm:grid-cols-2 xl:grid-cols-4"
        >
          {CORE_CRATES.map((crateItem) => {
            const Icon = crateItem.icon;
            const isSelected = crateItem.id === selectedId;
            return (
              <button
                key={crateItem.id}
                type="button"
                data-reveal
                onClick={() => setSelectedId(crateItem.id)}
                aria-pressed={isSelected}
                className={`group flex flex-col justify-between text-left border p-6 sm:p-7 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--accent)] ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--surface-elevated)]'
                    : 'border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--hairline-strong)] hover:bg-[var(--surface-elevated)]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className={`flex h-9 w-9 items-center justify-center border transition-all duration-150 group-hover:-translate-y-0.5 ${
                        isSelected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-[var(--hairline)] bg-[var(--canvas)]'
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${crateItem.accent}`} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-[var(--ink-faint)] tabular-nums">
                      {crateItem.index}
                    </span>
                  </div>

                  <h3 className="mt-5 font-mono text-base font-semibold tracking-tight text-[var(--ink-strong)]">
                    {crateItem.name}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-[var(--accent)]">{crateItem.role}</p>
                  <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-[var(--ink-muted)]">
                    {crateItem.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3.5 font-mono text-[11px] text-[var(--ink-faint)]">
                  <span>{crateItem.subsystem}</span>
                  <span className="text-[var(--ink)]">{crateItem.pathLabel}</span>
                </div>
              </button>
            );
          })}

          <article
            data-reveal
            className="flex flex-col justify-between border border-[var(--hairline-strong)] bg-[var(--surface-sunken)] p-6 sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <span className="hud-label text-[var(--success)]">Open Source</span>
                <span className="font-mono text-xs text-[var(--ink-faint)]">08</span>
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-[var(--ink-strong)]">
                Contribute drivers, themes, or extensions.
              </h3>
              <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-[var(--ink-muted)]">
                Pull requests, custom database drivers, and Rhai extension packs are welcome under
                Apache-2.0.
              </p>
            </div>

            <div className="mt-6 pt-3.5">
              <button
                type="button"
                onClick={onJumpToDownload}
                className="inline-flex items-center gap-2 bg-[var(--cta-bg)] px-4 py-2.5 font-mono text-xs font-semibold text-[var(--cta-ink)] hover:bg-[var(--cta-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Get Kosh Beta</span>
                <ArrowRight className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </SectionShell>
  );
}
