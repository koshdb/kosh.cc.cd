import { INCLUDED_MESSAGE } from '../utils/osDetect';
import { Database, ShieldCheck, Terminal } from 'lucide-react';
import { DatabasesSection } from '../components/DatabasesSection';
import { SectionEyebrow, SectionShell } from '../components/SectionShell';
import { DATABASE_ENGINES, type EngineId } from '../utils/databaseEngines';

interface EnginesPageProps {
  selectedEngineId: EngineId;
  onSelectEngineId: (id: EngineId) => void;
  onDownload: () => void;
}

export function EnginesPage({
  selectedEngineId,
  onSelectEngineId,
  onDownload,
}: EnginesPageProps) {
  return (
    <div className="pt-[52px]">
      <SectionShell id="engines-hero" rulerLabel="ENGINES">
        <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
          <p className="hud-label text-[var(--accent)]">Native Rust Drivers · {DATABASE_ENGINES.length} Connection Types</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold tracking-[-0.035em] text-[var(--ink-strong)] sm:text-5xl lg:text-6xl lg:leading-[1.05]">
            Databases and object storage in one workbench.
          </h1>
          <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--ink-muted)]">
            {INCLUDED_MESSAGE} Choose another connection type to
            install its driver, or download the matching version from the{' '}
            <a href="/drivers" className="underline">driver catalog</a> for offline setup.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="/download"
              onClick={(e) => {
                e.preventDefault();
                onDownload();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 bg-[var(--cta-bg)] px-5 py-2.5 font-mono text-xs font-semibold text-[var(--cta-ink)] hover:bg-[var(--cta-hover)] transition-colors"
            >
              <span>Download Kosh</span>
            </a>
          </div>
        </div>
      </SectionShell>

      <DatabasesSection
        selectedEngineId={selectedEngineId}
        onSelectEngineId={onSelectEngineId}
      />

      <SectionShell id="protocol-matrix" rulerLabel="MATRIX">
        <SectionEyebrow
          index="02"
          label="Wire & Security Matrix"
          annotation="Protocols, authentication and Rust crates by connection type"
        />

        <div className="px-6 py-16 sm:px-10 md:py-20 lg:px-12">
          <div className="overflow-x-auto border border-[var(--hairline)] bg-[var(--surface)]">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--hairline)] bg-[var(--surface-sunken)] font-mono text-[11px] text-[var(--ink-faint)] uppercase">
                  <th className="px-5 py-3.5 font-medium">Engine</th>
                  <th className="px-5 py-3.5 font-medium">Category</th>
                  <th className="px-5 py-3.5 font-medium">Wire Protocol</th>
                  <th className="px-5 py-3.5 font-medium">Rust Crate / TLS</th>
                  <th className="px-5 py-3.5 font-medium">Auth &amp; Modes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)]">
                {DATABASE_ENGINES.map((eng) => (
                  <tr
                    key={eng.id}
                    className="transition-colors hover:bg-[var(--surface-elevated)]/60"
                  >
                    <td className="px-5 py-4 font-mono font-semibold text-[var(--ink-strong)]">
                      <span className="inline-flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: eng.accentHex }}
                        />
                        {eng.name}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-[var(--ink-muted)]">
                      {eng.categoryLabel}
                    </td>
                    <td className="px-5 py-4 font-mono text-[var(--ink)]">{eng.wireProtocol}</td>
                    <td className="px-5 py-4 font-mono text-[var(--accent)]">{eng.rustCrate}</td>
                    <td className="px-5 py-4 text-[var(--ink-muted)]">{eng.authModes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <div className="border border-[var(--hairline)] bg-[var(--surface)] p-6">
              <Database className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-lg font-semibold text-[var(--ink-strong)]">
                Engine-Aware Object Explorer
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                PostgreSQL surfaces schemas, views, and functions; MySQL shows databases and events;
                MongoDB renders collection schemas and BSON field hints; Redis exposes keyspaces.
              </p>
            </div>
            <div className="border border-[var(--hairline)] bg-[var(--surface)] p-6">
              <Terminal className="h-4 w-4 text-[var(--success)]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-lg font-semibold text-[var(--ink-strong)]">
                Schema-Qualified Autocomplete
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                Instant SQL &amp; query completions handle quoted/backtick tables, table aliases,
                WHERE/SELECT clause ranking, and engine-specific DDL synthesis.
              </p>
            </div>
            <div className="border border-[var(--hairline)] bg-[var(--surface)] p-6">
              <ShieldCheck className="h-4 w-4 text-[var(--ink-strong)]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-lg font-semibold text-[var(--ink-strong)]">
                Pure-Rust TLS + Vault Security
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-muted)]">
                Every remote driver enforces Disable/Prefer/Require TLS modes via rustls while
                encrypting stored connection passwords inside local credentials.vault.
              </p>
            </div>
          </div>
        </div>
      </SectionShell>
    </div>
  );
}
