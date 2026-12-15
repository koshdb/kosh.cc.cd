import { Box, KeyRound, Lock, RefreshCw } from 'lucide-react';
import { OwnershipSection } from '../components/OwnershipSection';
import { SectionEyebrow, SectionShell } from '../components/SectionShell';

interface DocsPageProps {
  onJumpToDownload: () => void;
}

const KEYBOARD_SHORTCUTS = [
  { key: 'Cmd/Ctrl + K', action: 'Search Everywhere', desc: 'Commands, tables, query console tabs, themes, and dock panels' },
  { key: 'Cmd/Ctrl + P', action: 'Quick Open', desc: 'Filter tables, collections, views, stored routines, and files' },
  { key: 'Cmd/Ctrl + F', action: 'Find / Filter in Active Tab', desc: 'Focus inline find or local filter input inside any workspace panel' },
  { key: 'Cmd/Ctrl + Shift + P', action: 'Switch Dock Panel Tabs', desc: 'Focus Explorer, Console, Data Grid, Inspector, DDL, Themes, or Tools' },
  { key: 'Cmd/Ctrl + Enter', action: 'Run Query', desc: 'Execute statement at cursor or active query tab' },
  { key: 'Cmd/Ctrl + T / W', action: 'New / Close Console Tab', desc: 'Open a fresh SQL/Mongo/Redis console tab or close current' },
  { key: 'Cmd/Ctrl + Shift + T', action: 'Transpose Data Grid', desc: 'Toggle rows and columns axis cleanly while editing or inspecting' },
  { key: 'Cmd/Ctrl + Shift + L', action: 'Jump Grid Columns', desc: 'Search wide tables by column name and data type' },
  { key: 'Cmd/Ctrl + Shift + W', action: 'Focus Top WHERE Bar', desc: 'Filter active database tables natively with SQL WHERE clauses' },
  { key: 'Cmd/Ctrl + Shift + F', action: 'Format SQL / JSON', desc: 'Prettify query text in-place cleanly' },
  { key: 'Cmd/Ctrl + B / J / I', action: 'Toggle Docks', desc: 'Focus Left Explorer, Bottom Data Grid, or Right Inspector dock' },
  { key: 'Cmd/Ctrl + = / - / 0', action: 'UI Zoom Scale', desc: 'Adjust workspace scale smoothly for low-DPI and Retina screens' },
];

export function DocsPage({ onJumpToDownload }: DocsPageProps) {
  return (
    <div className="pt-[52px]">
      <SectionShell id="docs-hero" rulerLabel="DOCS">
        <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
          <p className="hud-label text-[var(--accent)]">Documentation &amp; Architecture</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold tracking-[-0.035em] text-[var(--ink-strong)] sm:text-5xl lg:text-6xl lg:leading-[1.05]">
            Keyboard-first workflows, encrypted vaults, and Rust extensions.
          </h1>
          <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--ink-muted)]">
            Reference guide for Kosh’s core shortcuts, local SHA-256-CTR + HMAC-SHA256 credential
            vault, sandboxed Rhai scripting host, and automated SHA-256 updater.
          </p>
        </div>
      </SectionShell>

      <SectionShell id="shortcuts" rulerLabel="SHORTCUTS">
        <SectionEyebrow
          index="01"
          label="Keyboard Navigation"
          annotation="Customizable in Customize Studio -> Shortcuts"
        />
        <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
          <div className="overflow-x-auto border border-[var(--hairline)] bg-[var(--surface)]">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--hairline)] bg-[var(--surface-sunken)] font-mono text-[11px] text-[var(--ink-faint)] uppercase">
                  <th className="px-5 py-3.5 font-medium">Shortcut</th>
                  <th className="px-5 py-3.5 font-medium">Command</th>
                  <th className="px-5 py-3.5 font-medium">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                {KEYBOARD_SHORTCUTS.map((row) => (
                  <tr key={row.key} className="hover:bg-[var(--surface-elevated)]/50">
                    <td className="px-5 py-4 font-mono font-semibold text-[var(--accent)] whitespace-nowrap">
                      {row.key}
                    </td>
                    <td className="px-5 py-4 font-mono font-medium text-[var(--ink-strong)]">
                      {row.action}
                    </td>
                    <td className="px-5 py-4 text-[var(--ink-muted)]">{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </SectionShell>

      <SectionShell id="vault" rulerLabel="SECURITY">
        <SectionEyebrow
          index="02"
          label="Security, Extensions & Auto-Update"
          annotation="Local-first primitives with zero cloud dependency"
        />
        <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
          <div className="grid gap-6 md:grid-cols-3">
            <article className="border border-[var(--hairline)] bg-[var(--surface)] p-7">
              <Lock className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-xl font-semibold text-[var(--ink-strong)]">
                Encrypted Credential Vault
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                Connection passwords and tokens are stored encrypted in{' '}
                <code className="font-mono text-xs text-[var(--ink-strong)]">credentials.vault</code>{' '}
                using SHA-256-CTR stream cipher + HMAC-SHA256 authentication backed by a strictly
                permissioned <code className="font-mono text-xs">0o600</code> local key file.
              </p>
            </article>

            <article id="extensions" className="border border-[var(--hairline)] bg-[var(--surface)] p-7">
              <Box className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-xl font-semibold text-[var(--ink-strong)]">
                Pure-Rust Rhai Extensions
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                Author SQL snippet packs, custom themes, and external CLI drivers inside local
                extension folders or GitHub repos. Executed in a bounded Rhai VM with a hard
                100,000-operation cap.
              </p>
            </article>

            <article className="border border-[var(--hairline)] bg-[var(--surface)] p-7">
              <RefreshCw className="h-4 w-4 text-[var(--ink-strong)]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-xl font-semibold text-[var(--ink-strong)]">
                Verified Auto-Updater
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                Streams GitHub Release packages with live progress bars, verifies SHA-256 hashes
                before modifying executables, swaps bundles safely on macOS, Windows, and Linux, and
                displays post-update release highlights automatically.
              </p>
            </article>
          </div>

          <div className="mt-10 border border-[var(--hairline)] bg-[var(--surface)] p-7">
            <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-strong)]">
              <KeyRound className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <span>Workspace Accessibility &amp; Controls</span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
              Every Slider, Switch, Button, Input, Tab Icon Shelf entry, Slim Single-Tab Header,
              Destructive SQL guard modal, and 3-layer Settings Tree node supports full keyboard
              Tab order, Arrow / Home / End adjustments, active-only panel linking (never yanking
              your custom layout), unobstructed top-layer active focus outlines, and crisp bundled
              IBM Plex Sans + Lilex typography at any zoom level.
            </p>
          </div>
        </div>
      </SectionShell>

      <OwnershipSection onJumpToDownload={onJumpToDownload} />
    </div>
  );
}
