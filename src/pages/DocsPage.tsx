import { Box, ExternalLink, KeyRound, Lock, Package, RefreshCw } from 'lucide-react';
import { OwnershipSection } from '../components/OwnershipSection';
import { SectionEyebrow, SectionShell } from '../components/SectionShell';
import { PACKAGE_REGISTRIES } from '../utils/registries';

interface DocsPageProps {
  onJumpToDownload: () => void;
}

const KEYBOARD_SHORTCUTS = [
  { key: 'Cmd/Ctrl + K', action: 'Search Everywhere', desc: 'Commands, tables, query console tabs, themes, and dock panels' },
  { key: 'Cmd/Ctrl + P', action: 'Quick Open', desc: 'Filter tables, collections, views, stored routines, and files' },
  { key: 'Cmd/Ctrl + B', action: 'Sidebar', desc: 'Hide the sidebar or bring it back without resetting the layout' },
  { key: 'Cmd/Ctrl + J', action: 'Bottom dock', desc: 'Show or hide the panels at the bottom' },
  { key: 'Cmd/Ctrl + Shift + B', action: 'Right dock', desc: 'Show or hide the panels on the right' },
  { key: 'Cmd/Ctrl + I', action: 'Inspector', desc: 'Move focus to Inspector' },
  { key: 'Cmd/Ctrl + 1', action: 'SQL editor', desc: 'Move focus to the active query' },
  { key: 'Cmd/Ctrl + 2', action: 'Data Grid', desc: 'Move focus to the current results' },
  { key: 'Cmd/Ctrl + 3', action: 'Explorer', desc: 'Restore Explorer and move keyboard focus to it' },
  { key: 'Cmd/Ctrl + Alt + D', action: 'Schema diagram', desc: 'Find a table, follow a foreign key or inspect DDL. Press 0 to fit and L to switch to the list.' },
  { key: 'Cmd/Ctrl + 4', action: 'SQL and results', desc: 'Open the editor above the current grid without starting another session' },
  { key: 'Cmd/Ctrl + 5', action: 'S3 files', desc: 'Browse folders and preview a selected object' },
  { key: 'Cmd/Ctrl + 6', action: 'Projects', desc: 'Group saved connections and filter Explorer' },
  { key: 'Cmd/Ctrl + 7', action: 'Extensions', desc: 'Find installed and available drivers, themes and extensions' },
  { key: 'Cmd/Ctrl + 8', action: 'Table view', desc: 'Return to the grid and keep pending edits' },
  { key: 'Cmd/Ctrl + 9', action: 'Activity menu', desc: 'Select an activity with the arrow keys and open it with Enter' },
  { key: 'Cmd/Ctrl + F', action: 'Find / Filter in Active Tab', desc: 'Focus inline find or local filter input inside any workspace panel' },
  { key: 'Cmd/Ctrl + Shift + P', action: 'Switch Dock Panel Tabs', desc: 'Focus Explorer, Console, Data Grid, Inspector, DDL, Themes, or Tools' },
  { key: 'Cmd/Ctrl + Enter', action: 'Run Query', desc: 'Execute statement at cursor or active query tab' },
  { key: 'Cmd/Ctrl + T / W', action: 'New / Close Console Tab', desc: 'Open a fresh SQL/Mongo/Redis console tab or close current' },
  { key: 'Cmd/Ctrl + Shift + T', action: 'Transpose Data Grid', desc: 'Toggle rows and columns axis cleanly while editing or inspecting' },
  { key: 'Cmd/Ctrl + Shift + L', action: 'Jump Grid Columns', desc: 'Search wide tables by column name and data type' },
  { key: 'Cmd/Ctrl + Shift + W', action: 'Focus Top WHERE Bar', desc: 'Filter active database tables natively with SQL WHERE clauses' },
  { key: 'Cmd/Ctrl + Shift + F', action: 'Format SQL / JSON', desc: 'Prettify query text in-place cleanly' },
  { key: 'Cmd/Ctrl + = / - / 0', action: 'UI Zoom Scale', desc: 'Adjust workspace scale smoothly for low-DPI and Retina screens' },
];

export function DocsPage({ onJumpToDownload }: DocsPageProps) {
  return (
    <div className="pt-[52px]">
      <SectionShell id="docs-hero" rulerLabel="DOCS">
        <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
          <p className="hud-label text-[var(--accent)]">Documentation &amp; Architecture</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold tracking-[-0.035em] text-[var(--ink-strong)] sm:text-5xl lg:text-6xl lg:leading-[1.05]">
            Working with Kosh
          </h1>
          <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--ink-muted)]">
            SQLite is ready offline. Choose another engine in <strong>New Connection</strong>
            {' '}to review the driver size before downloading it. MySQL and MariaDB share one package.
            After upgrading, you may need a new driver for the installed version.
          </p>
          <p className="mt-4 max-w-2xl leading-relaxed text-[var(--ink-muted)]">
            Restoring tabs and browsing a cached schema work offline. Open a table or run a query
            to connect. Tabs for the same profile share a session. Choose <strong>Sessions</strong>
            {' '}in the status bar to check its state. Disconnect before opening another profile
            for the same server address or file.
          </p>
          <p className="mt-4 max-w-2xl leading-relaxed text-[var(--ink-muted)]">
            Idle browsing connections close after two minutes by default. Custom SQL, filters and
            edits can keep a session open. Finish any transaction before disconnecting. If MySQL
            reports a full server or account, wait at least 15 seconds and retry when a slot is free.
          </p>
        </div>
      </SectionShell>

      <SectionShell id="s3" rulerLabel="S3" className="scroll-mt-16">
        <div className="px-6 py-12 sm:px-10 lg:px-12">
          <p className="hud-label text-[var(--accent)]">Amazon S3 · Read only</p>
          <h2 className="mt-4 font-display text-2xl font-semibold text-[var(--ink-strong)]">
            Browse folders and preview objects
          </h2>
          <div className="mt-6 grid gap-8 leading-relaxed text-[var(--ink-muted)] lg:grid-cols-2">
            <ol className="list-decimal space-y-3 pl-5">
              <li>Choose <strong>Amazon S3</strong> in New Connection. Use one general purpose bucket per connection.</li>
              <li>Enter the bucket name and region. The default region is <code>us-east-1</code>.
                Leave the endpoint blank for AWS or enter a compatible host without a scheme or path.
                HTTPS uses port 443 by default. Only loopback endpoints allow HTTP.</li>
              <li>Enter the access key ID and secret access key, or leave both blank for public access.
                Use keys limited to listing the bucket and reading the objects you need.
                This version does not load AWS CLI profiles or support session tokens.</li>
              <li>Optionally set a prefix such as <code>reports/</code> to narrow the results.</li>
            </ol>
            <div className="min-w-0">
              <p>Press <strong>Cmd/Ctrl + 5</strong> to open Files. Select a folder or object and
                press Enter. Backspace goes up one level. Page Up and Page Down move between pages.</p>
              <p className="mt-4">Search the first 256 KiB of UTF-8 text. Open an image or PDF up to 12 MiB.
                Use + and − to zoom, 0 to fit and Page Up or Page Down to change PDF pages.</p>
              <p className="mt-4">For audio and video, press Space to play or pause, M to mute and the arrow keys to seek.
                Playback uses AVFoundation on macOS. Linux needs libmpv.so.2 and Windows needs a compatible libmpv-2.dll or mpv-2.dll
                beside Kosh. Opening files and seeking can incur transfer charges.</p>
              <p className="mt-4">For the objects grid, use these commands separately with
                {' '}<code>reports/</code> as the saved prefix.</p>
              <dl className="mt-4 space-y-4">
                <div>
                  <dt><code className="text-[var(--ink-strong)]">LIST 2026/</code></dt>
                  <dd>Lists keys under <code>reports/2026/</code>. Run <code>LIST</code> alone to browse the saved prefix.</dd>
                </div>
                <div>
                  <dt><code className="break-all text-[var(--ink-strong)]">GET reports/2026/sales.csv</code></dt>
                  <dd>Use the full key from the grid. The preview reads up to 64 KiB of UTF-8 text.</dd>
                </div>
              </dl>
              <a className="mt-5 inline-block underline" href="/drivers">Find a driver for offline installation</a>
            </div>
          </div>
        </div>
      </SectionShell>

      <SectionShell id="services" rulerLabel="SERVICES" className="scroll-mt-16">
        <div className="px-6 py-12 sm:px-10 lg:px-12">
          <h2 className="text-2xl font-semibold tracking-tight">Read-only services</h2>
          <p className="mt-3 max-w-3xl text-[var(--ink-muted)]">
            In New Connection, select the service, review the driver download and enter the host and port.
            Use a read-only identity and keep TLS enabled. Browse collections in Explorer or run a LIST command.
          </p>
          <dl className="mt-6 divide-y divide-[var(--hairline)]">
            <div className="grid gap-2 py-4 sm:grid-cols-[10rem_1fr]">
              <dt className="font-semibold">RabbitMQ</dt>
              <dd>Use the management endpoint, virtual host, username and password. Run <code>LIST queues</code> or <code>LIST exchanges</code>.</dd>
            </div>
            <div className="grid gap-2 py-4 sm:grid-cols-[10rem_1fr]">
              <dt className="font-semibold">Jenkins</dt>
              <dd>Enter your username and API token. Add a context path if Jenkins runs under a prefix.
                Run <code>LIST jobs</code> or <code>LIST queue</code>.</dd>
            </div>
            <div className="grid gap-2 py-4 sm:grid-cols-[10rem_1fr]">
              <dt className="font-semibold">Kubernetes</dt>
              <dd>Enter the API endpoint, namespace and token. Run <code>LIST pods</code> or browse services,
                deployments, StatefulSets and jobs. Use Next to page through results in order.</dd>
            </div>
          </dl>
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

      <SectionShell id="packaging" rulerLabel="PACKAGING">
        <SectionEyebrow
          index="03"
          label="Distribution & Package Registries"
          annotation="Taps, buckets, Store MSIX & SHA-256 verification"
        />
        <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
          <div className="grid gap-6 md:grid-cols-2">
            <article className="border border-[var(--hairline)] bg-[var(--surface)] p-7">
              <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent)]">
                <Package className="h-4 w-4" aria-hidden="true" />
                <span>Canonical Identifiers &amp; Taps</span>
              </div>
              <h2 className="mt-3 font-display text-xl font-semibold text-[var(--ink-strong)]">
                App IDs &amp; Official Package Feeds
              </h2>
              <ul className="mt-4 space-y-2 text-xs text-[var(--ink-muted)] font-mono">
                <li>
                  Reverse-DNS ID / Winget / Flatpak:{' '}
                  <code className="text-[var(--ink-strong)]">cd.cc.kosh.Kosh</code>
                </li>
                <li>
                  Homebrew Cask:{' '}
                  <a
                    href="https://github.com/koshdb/homebrew-tap"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--accent)] hover:text-[var(--ink-strong)] underline"
                  >
                    koshdb/tap/kosh
                  </a>
                </li>
                <li>
                  Scoop Bucket:{' '}
                  <a
                    href="https://github.com/koshdb/scoop-bucket"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--accent)] hover:text-[var(--ink-strong)] underline"
                  >
                    koshdb/scoop-bucket
                  </a>
                </li>
                <li>
                  Chocolatey (Windows){' '}
                  <code className="text-[var(--ink-strong)]">choco install kosh</code>
                </li>
                <li>
                  Nix Flake:{' '}
                  <code className="text-[var(--ink-strong)]">github:koshdb/kosh</code>
                </li>
              </ul>
            </article>

            <article className="border border-[var(--hairline)] bg-[var(--surface)] p-7">
              <h2 className="font-display text-xl font-semibold text-[var(--ink-strong)]">
                Store Signing, Flathub &amp; Checksum Verification
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                Windows <code className="font-mono text-xs">.msix</code> Store builds support Partner
                Center identity overrides via{' '}
                <code className="font-mono text-xs text-[var(--ink-strong)]">
                  KOSH_MSIX_IDENTITY_NAME
                </code>{' '}
                and{' '}
                <code className="font-mono text-xs text-[var(--ink-strong)]">
                  KOSH_MSIX_PUBLISHER
                </code>
                . Flathub ownership proofs are served under{' '}
                <code className="font-mono text-xs">
                  /.well-known/org.flathub.VerifiedApps.txt
                </code>
                . Verify any release archive against{' '}
                <code className="font-mono text-xs">SHA256SUMS.txt</code> via{' '}
                <code className="font-mono text-xs">shasum -a 256</code> (macOS/Linux) or{' '}
                <code className="font-mono text-xs">Get-FileHash -Algorithm SHA256</code> (Windows).
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {PACKAGE_REGISTRIES.slice(0, 6).map((reg) => (
                  <a
                    key={reg.id}
                    href={reg.primaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 border border-[var(--hairline)] bg-[var(--canvas)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink)] hover:border-[var(--accent)]"
                  >
                    <span>{reg.primaryLinkLabel}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </article>
          </div>
        </div>
      </SectionShell>

      <OwnershipSection onJumpToDownload={onJumpToDownload} />
    </div>
  );
}
