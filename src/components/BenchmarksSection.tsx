import { INCLUDED_MESSAGE } from '../utils/osDetect';
import { useState } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import { Cpu, HardDrive, Layers } from 'lucide-react';
import { SectionEyebrow, SectionShell } from './SectionShell';

type ComparisonId = 'architecture' | 'drivers' | 'rendering';

interface ComparisonRow {
  runtime: string;
  metric: string;
  barPercent: number;
  note: string;
  highlight: boolean;
}

interface ComparisonSuite {
  id: ComparisonId;
  label: string;
  headline: string;
  detail: string;
  rows: ComparisonRow[];
}

const COMPARISON_SUITES: ComparisonSuite[] = [
  {
    id: 'architecture',
    label: 'Process Footprint',
    headline: 'Single native binary without an embedded browser engine or JVM heap.',
    detail:
      'Architectural comparison across runtime layers shipped to render query editors and grids.',
    rows: [
      {
        runtime: 'Kosh (Rust + GPUI)',
        metric: '1 native binary',
        barPercent: 18,
        note: 'Direct OS window + GPU shaders + tokio async runtime',
        highlight: true,
      },
      {
        runtime: 'Electron / Webview Clients',
        metric: 'Chromium + Node',
        barPercent: 72,
        note: 'Browser compositor, V8 isolate, and IPC serialization layers',
        highlight: false,
      },
      {
        runtime: 'JVM-Based DB IDEs',
        metric: 'JVM + Swing/AWT',
        barPercent: 100,
        note: 'Managed JVM heap + JDBC driver classloading overhead',
        highlight: false,
      },
    ],
  },
  {
    id: 'drivers',
    label: 'Driver Integration',
    headline: `${INCLUDED_MESSAGE} Install other native drivers on demand.`,
    detail:
      'No separate JRE, ODBC driver manager, or OpenSSL system package required at runtime.',
    rows: [
      {
        runtime: 'Kosh (`database-drivers`)',
        metric: 'Native Rust',
        barPercent: 100,
        note: 'PostgreSQL, MySQL, MariaDB, SQLite, libSQL, DuckDB, MongoDB, Redis, Valkey, ClickHouse, SQL Server, Amazon S3',
        highlight: true,
      },
      {
        runtime: 'Plugin-Download Clients',
        metric: 'External JARs',
        barPercent: 52,
        note: 'Requires downloading external driver archives per database vendor',
        highlight: false,
      },
      {
        runtime: 'ODBC Bridge Clients',
        metric: 'OS Driver Setup',
        barPercent: 34,
        note: 'Relies on system-installed unixODBC / DSN configurations',
        highlight: false,
      },
    ],
  },
  {
    id: 'rendering',
    label: 'Grid & Scrolling',
    headline: 'Virtualized Data Grid with Presets, Schema WHERE Assist, Frozen Columns & Custom Transpose.',
    detail:
      'Renders only visible columns and rows into GPUI while offering Kosh/DBeaver/DataGrip presets, checkbox Booleans, 1-6 frozen columns, Ctrl+Space WHERE suggestions, draggable transposed sizing, and live selection aggregates.',
    rows: [
      {
        runtime: 'Kosh DataGridView',
        metric: 'Virtualized GPUI',
        barPercent: 100,
        note: 'Metal 3 / Vulkan / DirectX 12 compositing with per-type color rules',
        highlight: true,
      },
      {
        runtime: 'DOM Virtual Scrollers',
        metric: 'HTML / CSS Layout',
        barPercent: 60,
        note: 'Browser style recalculation and DOM node recycling under fast scroll',
        highlight: false,
      },
      {
        runtime: 'Legacy Swing Tables',
        metric: 'CPU Repaints',
        barPercent: 48,
        note: 'Single-threaded UI repaint loops on wide JSON/document columns',
        highlight: false,
      },
    ],
  },
];

const HIGHLIGHTS = [
  {
    title: 'Zero OpenSSL Dependency',
    body: 'Network drivers negotiate TLS 1.2/1.3 using pure-Rust rustls and webpki-roots across macOS, Linux, and Windows.',
    icon: HardDrive,
  },
  {
    title: 'Engine-Specific Explorer & DDL',
    body: 'SQL catalogs show tables/views/routines; MongoDB generates $jsonSchema specs; Redis/Valkey shows prefix keyspaces.',
    icon: Layers,
  },
  {
    title: 'Calibrated for Every Display',
    body: 'Includes True Black OLED (#000000 with visible 1px borders), warm low-blue night presets, and glare-cut light themes.',
    icon: Cpu,
  },
];

export function BenchmarksSection() {
  const [activeSuiteId, setActiveSuiteId] = useState<ComparisonId>('architecture');
  const [listRef] = useAutoAnimate<HTMLDivElement>({ duration: 220, easing: 'ease-out' });

  const suite =
    COMPARISON_SUITES.find((s) => s.id === activeSuiteId) || COMPARISON_SUITES[0];

  return (
    <SectionShell id="benchmarks" rulerLabel="COMPARE">
      <SectionEyebrow
        index="07"
        label="Architecture Comparison"
        annotation="Rust + GPUI vs Electron and JVM runtimes"
      />

      <div className="px-6 py-20 sm:px-10 md:py-24 lg:px-12">
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              data-reveal
              className="text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-strong)] sm:text-4xl lg:text-[42px] lg:leading-[1.1]"
            >
              Why native Rust &amp; GPUI changes how a DB IDE feels.
            </h2>
          </div>

          <div className="max-w-full overflow-x-auto">
            <div
              className="inline-flex items-center border border-[var(--hairline)] bg-[var(--surface)]"
              role="tablist"
              aria-label="Architecture comparison categories"
            >
              {COMPARISON_SUITES.map((item) => {
                const selected = item.id === activeSuiteId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveSuiteId(item.id)}
                    className={`px-4 py-2 font-mono text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer border-r last:border-r-0 border-[var(--hairline)] ${
                      selected
                        ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] font-semibold'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="relative border border-[var(--hairline-strong)] bg-[var(--surface)] p-7 sm:p-10">
          <span aria-hidden="true" className="grid-crosshair -top-[4px] -left-[4px]" />
          <span aria-hidden="true" className="grid-crosshair -top-[4px] -right-[4px]" />
          <span aria-hidden="true" className="grid-crosshair -bottom-[4px] -left-[4px]" />
          <span aria-hidden="true" className="grid-crosshair -bottom-[4px] -right-[4px]" />

          <div className="flex flex-col gap-2 border-b border-[var(--hairline)] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-xl font-semibold tracking-tight text-[var(--ink-strong)] sm:text-2xl">
                {suite.headline}
              </h3>
              <p className="mt-1.5 text-sm text-[var(--ink-muted)]">{suite.detail}</p>
            </div>
            <div className="font-mono text-xs text-[var(--ink-faint)]">
              macOS Metal 3 · Linux Vulkan · Windows DX12
            </div>
          </div>

          <div ref={listRef} className="mt-8 space-y-7">
            {suite.rows.map((row) => (
              <div key={`${suite.id}-${row.runtime}`} className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span
                      className={`font-mono text-sm font-semibold ${
                        row.highlight ? 'text-[var(--ink-strong)]' : 'text-[var(--ink-muted)]'
                      }`}
                    >
                      {row.runtime}
                    </span>
                    <span className="text-xs text-[var(--ink-faint)]">{row.note}</span>
                  </div>
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      row.highlight ? 'text-[var(--success)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {row.metric}
                  </span>
                </div>

                <div className="h-2 w-full bg-[var(--hairline)]">
                  <div
                    className={`h-full transition-all duration-300 ${
                      row.highlight ? 'bg-[var(--accent)]' : 'bg-[var(--hairline-strong)]'
                    }`}
                    style={{ width: `${row.barPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="border border-[var(--hairline)] bg-[var(--surface)] p-6 sm:p-7"
              >
                <div className="flex items-center gap-2.5 font-mono text-xs font-semibold text-[var(--ink-strong)]">
                  <Icon className="h-4 w-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
                  <span>{item.title}</span>
                </div>
                <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-[var(--ink-muted)]">
                  {item.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </SectionShell>
  );
}
