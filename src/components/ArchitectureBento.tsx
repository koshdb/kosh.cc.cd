import { useState } from 'react';
import { Check, Copy, Cpu, Layers, Sparkles, TerminalSquare } from 'lucide-react';
import { SectionEyebrow, SectionShell } from './SectionShell';

type CodeTabId = 'view' | 'ddl' | 'cargo';

interface CodeTokenLine {
  num: string;
  parts: { text: string; tone?: 'plain' | 'kw' | 'type' | 'fn' | 'str' | 'num' | 'comment' }[];
}

const CODE_SNIPPETS: Record<
  CodeTabId,
  { filename: string; description: string; raw: string; lines: CodeTokenLine[] }
> = {
  view: {
    filename: 'crates/desktop-application/src/data_grid/mod.rs',
    description: 'Uniform-list virtualized table grid with per-type styling and inline FK links.',
    raw: `pub struct DataGridView {
  row_height: f32,
  pin_serial_column: bool,
  show_column_types: bool,
  type_styles: GridTypeStyles,
}`,
    lines: [
      {
        num: '01',
        parts: [
          { text: 'pub struct ', tone: 'kw' },
          { text: 'DataGridView ', tone: 'type' },
          { text: '{' },
        ],
      },
      {
        num: '02',
        parts: [
          { text: '  row_height: ', tone: 'plain' },
          { text: 'f32', tone: 'type' },
          { text: ',' },
        ],
      },
      {
        num: '03',
        parts: [
          { text: '  pin_serial_column: ', tone: 'plain' },
          { text: 'bool', tone: 'type' },
          { text: ',' },
        ],
      },
      {
        num: '04',
        parts: [
          { text: '  show_column_types: ', tone: 'plain' },
          { text: 'bool', tone: 'type' },
          { text: ',' },
        ],
      },
      {
        num: '05',
        parts: [
          { text: '  type_styles: ', tone: 'plain' },
          { text: 'GridTypeStyles', tone: 'type' },
          { text: ',' },
        ],
      },
      { num: '06', parts: [{ text: '}' }] },
    ],
  },
  ddl: {
    filename: 'crates/database-domain/src/ddl.rs',
    description: 'Engine-aware DDL synthesis generating SQL or MongoDB $jsonSchema specs.',
    raw: `pub fn synthesize_table_ddl(engine: &EngineKind, table: &TableInfo) -> String {
  if matches!(engine, EngineKind::MongoDb) || table.kind == TableKind::Collection {
    return format_mongodb_collection_spec(...);
  }
  draft.build_create_table_sql(engine)
}`,
    lines: [
      {
        num: '01',
        parts: [
          { text: 'pub fn ', tone: 'kw' },
          { text: 'synthesize_table_ddl', tone: 'fn' },
          { text: '(engine: &' },
          { text: 'EngineKind', tone: 'type' },
          { text: ', table: &' },
          { text: 'TableInfo', tone: 'type' },
          { text: ') -> ' },
          { text: 'String ', tone: 'type' },
          { text: '{' },
        ],
      },
      {
        num: '02',
        parts: [
          { text: '  if ', tone: 'kw' },
          { text: 'matches!', tone: 'fn' },
          { text: '(engine, ' },
          { text: 'EngineKind::MongoDb', tone: 'type' },
          { text: ') {' },
        ],
      },
      {
        num: '03',
        parts: [
          { text: '    return ', tone: 'kw' },
          { text: 'format_mongodb_collection_spec', tone: 'fn' },
          { text: '(table);' },
        ],
      },
      { num: '04', parts: [{ text: '  }' }] },
      {
        num: '05',
        parts: [
          { text: '  draft.', tone: 'plain' },
          { text: 'build_create_table_sql', tone: 'fn' },
          { text: '(engine)' },
        ],
      },
      { num: '06', parts: [{ text: '}' }] },
    ],
  },
  cargo: {
    filename: 'Cargo.toml',
    description: 'Seven modular workspace crates with pure-Rust TLS (rustls) across network drivers.',
    raw: `[workspace]
members = [
  "crates/database-domain",
  "crates/driver-plugin-sdk",
  "crates/database-drivers",
  "crates/extension-runtime",
  "crates/user-interface/components",
  "crates/user-interface/assets",
  "crates/desktop-application",
]`,
    lines: [
      { num: '01', parts: [{ text: '[workspace]', tone: 'kw' }] },
      { num: '02', parts: [{ text: 'members = [' }] },
      { num: '03', parts: [{ text: '  "crates/database-domain"', tone: 'str' }, { text: ',' }] },
      { num: '04', parts: [{ text: '  "crates/driver-plugin-sdk"', tone: 'str' }, { text: ',' }] },
      { num: '05', parts: [{ text: '  "crates/database-drivers"', tone: 'str' }, { text: ',' }] },
      { num: '06', parts: [{ text: '  "crates/extension-runtime"', tone: 'str' }, { text: ',' }] },
      { num: '07', parts: [{ text: '  "crates/user-interface/components"', tone: 'str' }, { text: ',' }] },
      { num: '08', parts: [{ text: '  "crates/desktop-application"', tone: 'str' }, { text: ',' }] },
      { num: '09', parts: [{ text: ']' }] },
    ],
  },
};

const TONE_CLASS: Record<NonNullable<CodeTokenLine['parts'][number]['tone']>, string> = {
  plain: 'text-[var(--ink)]',
  kw: 'text-[var(--accent)]',
  type: 'text-[var(--success)]',
  fn: 'text-[var(--ink-strong)] font-medium',
  str: 'text-[var(--warning)]',
  num: 'text-[var(--accent-bright)]',
  comment: 'text-[var(--ink-faint)]',
};

const STACK_NOTES = [
  {
    index: '[01]',
    name: 'GPUI Hardware Compositor',
    role: 'Metal 3 on macOS, Vulkan on Linux, and DirectX 12 on Windows—no browser DOM.',
    icon: Layers,
    iconColor: 'text-[var(--accent)]',
  },
  {
    index: '[02]',
    name: 'Async Rust Driver Pool',
    role: 'tokio + rustls network sessions cleanly separated behind driver-plugin-sdk.',
    icon: TerminalSquare,
    iconColor: 'text-[var(--success)]',
  },
  {
    index: '[03]',
    name: 'Engine-Aware Explorer & DDL',
    role: 'Renders schemas for SQL, collections & $jsonSchema for MongoDB, patterns for Redis.',
    icon: Sparkles,
    iconColor: 'text-[var(--warning)]',
  },
  {
    index: '[04]',
    name: 'Rhai Customization Runtime',
    role: 'Live extension themes, SQL snippets, and custom keymaps inside a 100k-ops sandbox.',
    icon: Cpu,
    iconColor: 'text-[var(--accent)]',
  },
];

function handleLiquidPointer(e: React.PointerEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
  const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
  e.currentTarget.style.setProperty('--pointer-x', `${x.toFixed(1)}%`);
  e.currentTarget.style.setProperty('--pointer-y', `${y.toFixed(1)}%`);
}

export function ArchitectureBento() {
  const [activeTab, setActiveTab] = useState<CodeTabId>('view');
  const [copiedCode, setCopiedCode] = useState(false);

  const snippet = CODE_SNIPPETS[activeTab];

  const handleCopySnippet = async () => {
    try {
      await navigator.clipboard.writeText(snippet.raw);
    } catch {
      // Clipboard fallback
    }
    setCopiedCode(true);
    window.setTimeout(() => setCopiedCode(false), 1800);
  };

  return (
    <SectionShell id="architecture" rulerLabel="SYSTEMS">
      <SectionEyebrow
        index="03"
        label="Core Architecture"
        annotation="Rust 2024 Edition · GPUI native desktop"
      />

      <div className="px-6 py-20 sm:px-10 md:py-24 lg:px-12">
        <div className="mb-14 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              data-reveal
              className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-strong)] sm:text-4xl lg:text-[42px] lg:leading-[1.1]"
            >
              Native desktop architecture,{' '}
              <span className="text-[var(--ink-muted)]">not a bundled web wrapper.</span>
            </h2>
          </div>
          <p data-reveal className="max-w-md text-sm sm:text-base leading-relaxed text-[var(--ink-muted)]">
            Every query editor, dockable tab bar, data grid cell, and inspector tree compiles directly
            into a single Rust binary backed by GPUI.
          </p>
        </div>

        <div className="relative grid gap-6 lg:grid-cols-12">
          {/* Card 01: Workspace Crate Map Preview */}
          <article
            onPointerMove={handleLiquidPointer}
            className="liquid-cell flex flex-col justify-between border border-[var(--hairline)] bg-[var(--surface)] lg:col-span-7"
          >
            <div className="border-b border-[var(--hairline)] bg-[var(--surface-sunken)] p-6 sm:p-8">
              <div className="border border-[var(--hairline-strong)] bg-[var(--code-bg)]">
                <div className="flex items-center justify-between border-b border-[var(--hairline)] px-4 py-3 font-mono text-[11px] text-[var(--ink-faint)]">
                  <span>Kosh Workspace Tree</span>
                  <span className="text-[var(--success)]">7 Rust crates · Zero JS VM</span>
                </div>
                <div className="grid grid-cols-12 divide-x divide-[var(--hairline)] font-mono text-xs">
                  <div className="col-span-5 sm:col-span-4 p-4 space-y-2 text-[var(--ink-faint)]">
                    <div className="text-[var(--ink-strong)]">crates/</div>
                    <div className="pl-3 text-[var(--accent)]">database-domain/</div>
                    <div className="pl-3 text-[var(--success)]">database-drivers/</div>
                    <div className="pl-3">extension-runtime/</div>
                    <div className="pl-3">user-interface/</div>
                    <div className="pl-3">desktop-application/</div>
                  </div>
                  <div className="col-span-7 sm:col-span-8 p-4 space-y-2 text-[11px] sm:text-xs">
                    <div className="flex items-center justify-between text-[var(--ink-faint)]">
                      <span>driver-sdk · session trait</span>
                      <span className="text-[var(--warning)]">async + rustls</span>
                    </div>
                    <div className="pt-1 text-[var(--ink)]">
                      <span className="text-[var(--accent)]">impl</span>{' '}
                      <span className="text-[var(--ink-strong)]">DatabaseSession</span>{' '}
                      <span className="text-[var(--accent)]">for</span>{' '}
                      <span className="text-[var(--success)]">MongoSession</span> &#123;
                    </div>
                    <div className="pl-4 text-[var(--ink-muted)]">
                      introspect_catalog() -&gt; CatalogSnapshot
                    </div>
                    <div className="pl-4 text-[var(--ink-muted)]">
                      execute_query() -&gt; QueryResult
                    </div>
                    <div className="text-[var(--ink)]">&#125;</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-7 sm:p-9">
              <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-faint)] mb-2">
                <span className="text-[var(--ink-strong)]">01</span>
                <span aria-hidden="true">/</span>
                <span>Modular Driver Trait &amp; GPU Grid</span>
              </div>
              <h3 className="text-xl font-semibold tracking-tight text-[var(--ink-strong)]">
                Shared async session contract across macOS, Linux, and Windows.
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                SQL databases, MongoDB collections, Redis/Valkey keyspaces, and DuckDB files all flow
                through one strongly typed cell value representation.
              </p>
            </div>
          </article>

          {/* Card 02: Surface Drafting Blueprint */}
          <article
            onPointerMove={handleLiquidPointer}
            className="group liquid-cell flex flex-col justify-between border border-[var(--hairline)] bg-[var(--surface)] lg:col-span-5"
          >
            <div className="relative flex h-[240px] items-center justify-center border-b border-[var(--hairline)] bg-[var(--surface-sunken)] p-6 overflow-hidden">
              <svg
                viewBox="0 0 360 200"
                aria-hidden="true"
                className="h-full w-full max-w-[340px] text-[var(--ink-strong)]"
              >
                <line x1="16" y1="100" x2="344" y2="100" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
                <line x1="180" y1="12" x2="180" y2="188" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
                <g className="origin-center transition-transform duration-500 ease-out group-hover:rotate-45">
                  <circle cx="180" cy="100" r="74" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="3 4" />
                  <circle cx="180" cy="100" r="46" fill="none" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1" />
                </g>
                <rect x="116" y="48" width="128" height="104" fill="currentColor" fillOpacity="0.03" stroke="currentColor" strokeWidth="1" />
                <rect
                  x="136"
                  y="68"
                  width="88"
                  height="64"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.4"
                  className="origin-center transition-transform duration-300 ease-out group-hover:scale-110"
                />
                <text x="20" y="30" fill="currentColor" fillOpacity="0.55" fontSize="9" fontFamily="JetBrains Mono, monospace">
                  GPUI · TAB SURFACE &amp; DOCK
                </text>
                <text x="340" y="182" textAnchor="end" fill="var(--accent)" fontSize="9" fontFamily="JetBrains Mono, monospace">
                  SMOOTH ARCS · 1PX STROKE
                </text>
              </svg>
            </div>

            <div className="p-7 sm:p-9">
              <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-faint)] mb-2">
                <span className="text-[var(--ink-strong)]">02</span>
                <span aria-hidden="true">/</span>
                <span>Custom Tab Surface &amp; Dock Engine</span>
              </div>
              <h3 className="text-xl font-semibold tracking-tight text-[var(--ink-strong)]">
                Continuous tab strokes, split panels, and crisp 1px borders.
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-muted)]">
                Custom-painted tab curves, deduplicated dock routing, and DPI-crisp dividers adapt
                automatically to user radius and opacity settings.
              </p>
            </div>
          </article>

          {/* Card 03: Architecture Stack List */}
          <article
            onPointerMove={handleLiquidPointer}
            className="liquid-cell flex flex-col justify-between border border-[var(--hairline)] bg-[var(--surface)] p-7 sm:p-9 lg:col-span-5"
          >
            <div>
              <div className="flex items-center gap-2 font-mono text-xs text-[var(--ink-faint)] mb-2">
                <span className="text-[var(--ink-strong)]">03</span>
                <span aria-hidden="true">/</span>
                <span>Native Engineering Stack</span>
              </div>
              <h3 className="text-xl font-semibold tracking-tight text-[var(--ink-strong)]">
                Inspectable subsystems from wire byte to GPU pass.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                Built cleanly without dynamic JavaScript plugin hosts or OS TLS library mismatches.
              </p>
            </div>

            <ul className="mt-6 divide-y divide-[var(--hairline)] border-t border-[var(--hairline)]">
              {STACK_NOTES.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.name} className="flex items-start gap-3 py-3.5">
                    <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${item.iconColor}`} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[var(--ink-strong)]">{item.name}</span>
                        <span className="font-mono text-[11px] text-[var(--ink-faint)]">{item.index}</span>
                      </div>
                      <div className="mt-1 text-xs leading-relaxed text-[var(--ink-muted)]">
                        {item.role}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </article>

          {/* Card 04: Interactive Workspace Source Viewer */}
          <article
            onPointerMove={handleLiquidPointer}
            className="liquid-cell min-w-0 flex flex-col justify-between border border-[var(--hairline)] bg-[var(--surface)] p-7 sm:p-9 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4">
              <div className="max-w-full overflow-x-auto">
                <div
                  className="inline-flex items-center border border-[var(--hairline)] bg-[var(--canvas)]"
                  role="tablist"
                  aria-label="Source code snippets"
                >
                  {(['view', 'ddl', 'cargo'] as CodeTabId[]).map((tabId) => {
                    const selected = activeTab === tabId;
                    const label =
                      tabId === 'view'
                        ? 'data_grid.rs'
                        : tabId === 'ddl'
                          ? 'ddl.rs'
                          : 'Cargo.toml';
                    return (
                      <button
                        key={tabId}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setActiveTab(tabId)}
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

              <button
                type="button"
                onClick={handleCopySnippet}
                aria-label={`Copy ${snippet.filename}`}
                className="inline-flex items-center gap-1.5 border border-[var(--hairline)] bg-[var(--canvas)] px-3 py-2 font-mono text-xs font-medium text-[var(--ink-strong)] hover:border-[var(--hairline-strong)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                    <span className="text-[var(--success)]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy snippet</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--ink-faint)] mb-3">
                <span className="text-[var(--ink-strong)]">{snippet.filename}</span>
                <span>{snippet.description}</span>
              </div>

              <pre className="max-w-full overflow-x-auto border border-[var(--hairline)] bg-[var(--code-bg)] p-5 font-mono text-[12px] sm:text-[12.5px] leading-[1.75]">
                <code>
                  {snippet.lines.map((line) => (
                    <div key={line.num} className="flex gap-4">
                      <span className="select-none text-[var(--ink-faint)] tabular-nums">{line.num}</span>
                      <span>
                        {line.parts.map((part, i) => (
                          <span key={i} className={TONE_CLASS[part.tone || 'plain']}>
                            {part.text}
                          </span>
                        ))}
                      </span>
                    </div>
                  ))}
                </code>
              </pre>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--hairline)] pt-4 font-mono text-xs text-[var(--ink-faint)]">
              <span>Rust 2024 Edition · Pure-Rust rustls TLS</span>
              <span className="text-[var(--ink-strong)]">Apache-2.0</span>
            </div>
          </article>
        </div>
      </div>
    </SectionShell>
  );
}
