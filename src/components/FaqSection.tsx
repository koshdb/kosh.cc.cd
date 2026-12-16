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
    question: 'Can I customize Data Grid presets, column freezing, WHERE filters, and transpose sizes?',
    answer:
      'Yes. Choose between Kosh Modern, Kosh Classic, DBeaver, and DataGrip table presets in one click, freeze 1–6 leading columns, style Booleans as checkboxes or pills, customize NULL placeholders and grid rules, use schema-aware Ctrl+Space WHERE filter suggestions, drag Field/Record borders or adjust row heights in Transpose view (Cmd/Ctrl+Shift+T), and view live Sum/Avg/Min..Max aggregates in the status bar.',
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
  {
    question: 'Which package managers and app registries distribute Kosh?',
    answer:
      'You can install Kosh immediately via our official Homebrew tap (brew install --cask koshdb/tap/kosh), Scoop bucket (scoop bucket add koshdb https://github.com/koshdb/scoop-bucket && scoop install kosh), Nix Flake (nix run github:koshdb/kosh), Cargo (cargo install --git https://github.com/koshdb/kosh desktop-application --locked), or direct .dmg, .pkg, .deb, .rpm, .AppImage, .msi, and .msix downloads on GitHub Releases. Chocolatey (kosh), Winget (cd.cc.kosh.Kosh, PR #508348), AppImageHub (PR #13787), Arch AUR (kosh / kosh-bin), Flathub offline manifests, and Snapcraft definitions are also published and linked on the Download page.',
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
