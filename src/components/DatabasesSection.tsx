import { useState } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Check, Copy, Database, Lock, Terminal } from 'lucide-react';
import {
  DATABASE_ENGINES,
  ENGINE_CATEGORIES,
  filterDatabaseEngines,
  getDatabaseEngineById,
  type EngineCategory,
  type EngineId,
} from '../utils/databaseEngines';
import { DatabaseEngineIcon } from './DatabaseIcons';
import { SectionEyebrow, SectionShell } from './SectionShell';

interface DatabasesSectionProps {
  selectedEngineId: EngineId;
  onSelectEngineId: (id: EngineId) => void;
}

export function DatabasesSection({
  selectedEngineId,
  onSelectEngineId,
}: DatabasesSectionProps) {
  const [category, setCategory] = useState<EngineCategory>('all');
  const [copiedQuery, setCopiedQuery] = useState(false);
  const [gridRef] = useAutoAnimate<HTMLDivElement>({ duration: 220, easing: 'ease-out' });

  const visibleEngines = filterDatabaseEngines(category);
  const activeEngine = getDatabaseEngineById(selectedEngineId);

  const handleCategoryChange = (nextCategory: EngineCategory) => {
    setCategory(nextCategory);
    const nextList = filterDatabaseEngines(nextCategory);
    if (!nextList.some((item) => item.id === selectedEngineId) && nextList[0]) {
      onSelectEngineId(nextList[0].id);
    }
  };

  const handleCopyQuery = async () => {
    try {
      await navigator.clipboard.writeText(activeEngine.sampleQuery.join('\n'));
    } catch {
      // Clipboard fallback
    }
    setCopiedQuery(true);
    window.setTimeout(() => setCopiedQuery(false), 1600);
  };

  return (
    <SectionShell id="engines" rulerLabel="ENGINES">
      <SectionEyebrow
        index="01"
        label="Supported Engines"
        annotation="Rust drivers for databases and object storage"
      />

      <div className="px-6 py-20 sm:px-10 md:py-24 lg:px-12">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <h2
              data-reveal
              className="max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-strong)] sm:text-4xl lg:text-[42px] lg:leading-[1.1]"
            >
              One workspace across{' '}
              <span className="text-[var(--accent)]">databases</span> and object storage.
            </h2>
            <p data-reveal className="max-w-md text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
              Connect natively to PostgreSQL, MySQL, MariaDB, SQLite, libSQL, DuckDB, MongoDB, Redis,
              Valkey, ClickHouse, and SQL Server. Browse Amazon S3 buckets with the read-only S3 driver.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] pt-6">
            <div
              className="inline-flex flex-wrap items-center border border-[var(--hairline)] bg-[var(--surface)]"
              role="tablist"
              aria-label="Filter connections"
            >
              {ENGINE_CATEGORIES.map((cat, index) => {
                const selected = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    id={'category-' + cat.id}
                    aria-controls="connection-options"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => handleCategoryChange(cat.id)}
                    onKeyDown={event => {
                      const count = ENGINE_CATEGORIES.length;
                      let next = index;
                      switch (event.key) {
                        case 'ArrowLeft': next = (index + count - 1) % count; break;
                        case 'ArrowRight': next = (index + 1) % count; break;
                        case 'Home': next = 0; break;
                        case 'End': next = count - 1; break;
                        default: return;
                      }
                      event.preventDefault();
                      const { id } = ENGINE_CATEGORIES[next];
                      handleCategoryChange(id);
                      document.getElementById('category-' + id)?.focus();
                    }}
                    className={`px-4 py-2 font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer border-r last:border-r-0 border-[var(--hairline)] ${
                      selected
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] font-semibold'
                        : 'bg-transparent text-[var(--ink-muted)] hover:text-[var(--ink-strong)] hover:bg-[var(--surface-elevated)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-xs text-[var(--ink-faint)] tabular-nums">
              Showing {visibleEngines.length} of {DATABASE_ENGINES.length} connections
            </span>
          </div>
        </div>

        {/* Breathing card grid rather than edge-to-edge dense boxes */}
        <div
          ref={gridRef}
          id="connection-options"
          role="tabpanel"
          aria-labelledby={'category-' + category}
          data-testid="database-engines-grid"
          className="mt-10 grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {visibleEngines.map((engine) => {
            const isSelected = engine.id === activeEngine.id;
            return (
              <button
                key={engine.id}
                type="button"
                onClick={() => onSelectEngineId(engine.id)}
                aria-pressed={isSelected}
                className={`group flex flex-col justify-between text-left border p-6 sm:p-7 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--accent)] ${
                  isSelected
                    ? 'border-[var(--accent)] bg-[var(--surface-elevated)]'
                    : 'border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--hairline-strong)] hover:bg-[var(--surface-elevated)]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="flex items-center justify-center text-[var(--ink-strong)] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:scale-110">
                      <DatabaseEngineIcon id={engine.id} className="h-6 w-6" />
                    </span>
                    <span className="font-mono text-[11px] text-[var(--ink-faint)]">
                      {engine.categoryLabel}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-semibold tracking-tight text-[var(--ink-strong)]">
                    {engine.name}
                  </h3>
                  <p className="mt-1 font-mono text-[11px] text-[var(--accent)]">{engine.rustCrate}</p>
                  <p className="mt-3 text-xs sm:text-[13px] leading-relaxed text-[var(--ink-muted)]">
                    {engine.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between gap-2 border-t border-[var(--hairline)] pt-3.5 font-mono text-[11px] text-[var(--ink-faint)]">
                  <span className="truncate">{engine.wireProtocol.split(' + ')[0]}</span>
                  {isSelected && <span className="text-[var(--success)] shrink-0">Selected</span>}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Engine Protocol & Sample Workbench Card */}
        <div className="mt-10 relative border border-[var(--hairline-strong)] bg-[var(--surface)]">
          <span aria-hidden="true" className="grid-crosshair -top-[4px] -left-[4px]" />
          <span aria-hidden="true" className="grid-crosshair -top-[4px] -right-[4px]" />
          <span aria-hidden="true" className="grid-crosshair -bottom-[4px] -left-[4px]" />
          <span aria-hidden="true" className="grid-crosshair -bottom-[4px] -right-[4px]" />

          <div className="flex">
            <div
              aria-hidden="true"
              className="hidden md:flex w-11 shrink-0 items-center justify-center border-r border-[var(--hairline)] bg-[var(--surface-sunken)] py-6"
            >
              <span className="vertical-rail-text font-mono text-[10px] tracking-[0.22em] text-[var(--ink-faint)] uppercase">
                WIRE DRIVER // <span className="text-[var(--accent)]">{activeEngine.shortName}</span>
              </span>
            </div>

            <div className="flex-1 min-w-0 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--hairline)]">
              <div className="p-7 sm:p-9 lg:col-span-5 flex flex-col justify-between gap-7">
                <div>
                  <div className="flex items-center gap-3.5 text-[var(--ink-strong)]">
                    <DatabaseEngineIcon id={activeEngine.id} className="h-7 w-7 shrink-0" />
                    <div>
                      <div className="font-mono text-[11px] text-[var(--accent)]">
                        ENGINE DRIVER PROFILE
                      </div>
                      <h3 className="text-xl font-semibold text-[var(--ink-strong)]">
                        {activeEngine.name}
                      </h3>
                    </div>
                  </div>

                  <dl className="mt-6 space-y-3.5 border-t border-[var(--hairline)] pt-5 text-xs">
                    <div className="flex items-start justify-between gap-4">
                      <dt className="font-mono text-[var(--ink-faint)] shrink-0">Protocol</dt>
                      <dd className="font-mono text-right text-[var(--ink-strong)]">
                        {activeEngine.wireProtocol}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="font-mono text-[var(--ink-faint)] shrink-0">Rust Crate</dt>
                      <dd className="font-mono text-right text-[var(--accent)]">
                        {activeEngine.rustCrate}
                      </dd>
                    </div>
                    <div className="flex items-start justify-between gap-4">
                      <dt className="font-mono text-[var(--ink-faint)] shrink-0 flex items-center gap-1.5">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>Auth &amp; Safety</span>
                      </dt>
                      <dd className="font-mono text-right text-[var(--ink)]">
                        {activeEngine.authModes}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="border-t border-[var(--hairline)] pt-4 text-xs leading-relaxed text-[var(--ink-muted)]">
                  <span className="font-mono text-[var(--ink-strong)]">Workbench integration: </span>
                  {activeEngine.workbenchFeature}
                </div>
              </div>

              <div className="p-7 sm:p-9 lg:col-span-7 flex flex-col justify-between bg-[var(--surface-sunken)]">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-4">
                    <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-strong)]">
                      <Database className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                      <span>{activeEngine.sampleLabel}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyQuery}
                      className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--surface)] px-3 py-1.5 font-mono text-[11px] text-[var(--ink-strong)] hover:border-[var(--hairline-strong)] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {copiedQuery ? (
                        <>
                          <Check className="h-3 w-3 text-[var(--success)]" aria-hidden="true" />
                          <span className="text-[var(--success)]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>Copy sample</span>
                        </>
                      )}
                    </button>
                  </div>

                  <pre className="mt-5 overflow-x-auto border border-[var(--hairline)] bg-[var(--code-bg)] p-5 font-mono text-xs sm:text-[12.5px] leading-[1.75] text-[var(--ink)]">
                    <code>
                      {activeEngine.sampleQuery.map((line, i) => (
                        <div key={i} className="flex gap-3">
                          <span className="select-none text-[var(--ink-faint)] tabular-nums">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span className="whitespace-pre">{line}</span>
                        </div>
                      ))}
                    </code>
                  </pre>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-4 font-mono text-xs">
                  <span className="flex items-center gap-2 text-[var(--success)]">
                    <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{activeEngine.sampleResultMeta}</span>
                  </span>
                  <span className="text-[var(--ink-faint)]">Direct driver execution</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SectionShell>
  );
}
