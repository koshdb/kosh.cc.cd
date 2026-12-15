import { Plus } from 'lucide-react';
import { SectionEyebrow, SectionShell } from './SectionShell';

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Which databases does Kosh support out of the box?',
    answer:
      'Kosh compiles built-in Rust drivers for 11 engines: PostgreSQL, MySQL, MariaDB, SQLite, libSQL / Turso, DuckDB, MongoDB, Redis, Valkey, ClickHouse, and Microsoft SQL Server. Network protocols use pure-Rust TLS (rustls), bounded pools, and query timeouts with no separate OpenSSL, JRE, or ODBC setup.',
  },
  {
    question: 'Does Kosh adapt to OLED monitors and bright daylight screens?',
    answer:
      'Yes. Both the desktop IDE and this website include monitor-calibrated Dark, Light, and True Black (OLED) themes, plus Zed’s crisp IBM Plex Sans and Lilex fonts with Cmd/Ctrl + =/-/0 UI zoom for low-DPI monitors.',
  },
  {
    question: 'Can I customize Data Grid type colors, transpose rows, and filter large tables?',
    answer:
      'Yes. In the Data Grid toolbar and the 3-layer Customize Studio, you can toggle Transpose view (Cmd/Ctrl+Shift+T), filter directly with the top SQL WHERE bar (Cmd/Ctrl+Shift+W), jump across wide tables via Column Search (Cmd/Ctrl+Shift+L), stream progressive scroll batches without blocking SQL Console queries, and configure per-type colors, alignment, pinned #, and type header badges.',
  },
  {
    question: 'How does the Explorer handle non-SQL engines like MongoDB and Redis?',
    answer:
      'Explorer automatically tailors its tree hierarchy per engine—showing schemas and routines for PostgreSQL, databases/events/procedures for MySQL/MariaDB, collections and indexes with $jsonSchema DDL specs for MongoDB, and key patterns for Redis/Valkey.',
  },
  {
    question: 'How do auto-updates and crash diagnostics work?',
    answer:
      'Kosh checks GitHub Releases automatically, streams updates with live byte progress and SHA-256 verification, relaunches cleanly, and displays release notes. If an unexpected panic or abort ever occurs, Kosh saves a scrubbed diagnostic report locally and lets you file a pre-filled GitHub issue.',
  },
  {
    question: 'What license does Kosh use and can I contribute?',
    answer:
      'Kosh is open source under the Apache-2.0 license on GitHub (koshdb/kosh). Pull requests for drivers, UI components, themes, Rhai extensions, and documentation are welcome.',
  },
];

export function FaqSection() {
  return (
    <SectionShell id="faq" rulerLabel="FAQ">
      <SectionEyebrow
        index="08"
        label="Technical FAQ"
        annotation="Supported engines, themes, customization & releases"
      />

      <div className="px-6 py-20 sm:px-10 md:py-24 lg:px-12">
        <div className="mb-12">
          <h2
            data-reveal
            className="max-w-2xl font-display text-3xl font-semibold tracking-[-0.03em] text-[var(--ink-strong)] sm:text-4xl lg:text-[42px] lg:leading-[1.1]"
          >
            Common questions from database engineers.
          </h2>
        </div>

        <div className="flex flex-col gap-3">
          {FAQ_ITEMS.map((item, idx) => (
            <details
              key={item.question}
              className="group border border-[var(--hairline)] bg-[var(--surface)] transition-colors open:border-[var(--hairline-strong)]"
            >
              <summary className="flex cursor-pointer list-none items-center gap-4 px-6 py-5 sm:px-8 sm:py-6 [&::-webkit-details-marker]:hidden hover:bg-[var(--surface-elevated)]/60 transition-colors">
                <span className="hud-label w-8 shrink-0 text-[var(--accent)] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="flex-1 font-display text-base sm:text-lg font-medium tracking-[-0.015em] text-[var(--ink-strong)]">
                  {item.question}
                </span>
                <Plus
                  aria-hidden="true"
                  className="h-4 w-4 shrink-0 text-[var(--ink-faint)] transition-transform duration-150 group-open:rotate-45 group-open:text-[var(--accent)]"
                />
              </summary>
              <p className="max-w-3xl px-6 pb-7 pl-[4.25rem] text-sm leading-relaxed text-[var(--ink-muted)] sm:px-8 sm:pl-[5rem]">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </SectionShell>
  );
}
