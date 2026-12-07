import {
  GITHUB_RELEASE_URL,
  GITHUB_REPO_URL,
  RELEASE_BASE_URL,
  RELEASE_VERSION,
  SHA256SUMS_URL,
} from '../utils/osDetect';
import type { SiteThemeId } from '../utils/themes';
import { ThemeSwitcher } from './ThemeSwitcher';

interface SiteFooterProps {
  themeId: SiteThemeId;
  resolvedScheme: 'dark' | 'light';
  onChangeTheme: (next: SiteThemeId) => void;
  onNavigate: (sectionId: string) => void;
}

const FOOTER_COLUMNS: {
  heading: string;
  links: { label: string; href: string; sectionId?: string; external?: boolean }[];
}[] = [
  {
    heading: 'Workbench',
    links: [
      { label: '11 Supported Engines', href: '#engines', sectionId: 'engines' },
      { label: 'Customize & Controls', href: '#security', sectionId: 'security' },
      { label: 'Engine Architecture', href: '#architecture', sectionId: 'architecture' },
      { label: 'Interactive Pipeline', href: '#pipeline', sectionId: 'pipeline' },
    ],
  },
  {
    heading: 'Platform',
    links: [
      { label: 'Workspace Crates', href: '#crates', sectionId: 'crates' },
      { label: 'Ownership Charter', href: '#ownership', sectionId: 'ownership' },
      { label: 'Architecture Comparison', href: '#benchmarks', sectionId: 'benchmarks' },
      { label: 'Technical FAQ', href: '#faq', sectionId: 'faq' },
    ],
  },
  {
    heading: 'Downloads',
    links: [
      { label: 'All Platforms', href: '#download', sectionId: 'download' },
      {
        label: 'macOS Universal DMG',
        href: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-universal.dmg`,
        external: true,
      },
      {
        label: 'Linux x86_64 AppImage',
        href: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.AppImage`,
        external: true,
      },
      {
        label: 'Windows x64 MSI',
        href: `${RELEASE_BASE_URL}/Kosh-${RELEASE_VERSION}-x86_64.msi`,
        external: true,
      },
    ],
  },
  {
    heading: 'Verification',
    links: [
      { label: 'GitHub Repository', href: GITHUB_REPO_URL, external: true },
      { label: 'Beta Releases', href: GITHUB_RELEASE_URL, external: true },
      { label: 'SHA256SUMS.txt', href: SHA256SUMS_URL, external: true },
      { label: 'Manifest JSON', href: '/release-manifest.json', external: true },
    ],
  },
];

export function SiteFooter({
  themeId,
  resolvedScheme,
  onChangeTheme,
  onNavigate,
}: SiteFooterProps) {
  return (
    <footer className="border-t border-[var(--hairline)] bg-[var(--canvas)]">
      <div className="mx-auto max-w-[1280px] border-x border-[var(--hairline)]">
        <div className="grid gap-px bg-[var(--hairline)] md:grid-cols-4 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div className="flex flex-col justify-between bg-[var(--canvas)] p-7 md:col-span-4 md:p-10 lg:col-span-1">
            <div>
              <a
                href="#top"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('top');
                }}
                className="inline-flex items-center gap-3 text-[var(--ink-strong)] hover:opacity-80 transition-opacity"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <rect x="1" y="1" width="22" height="22" stroke="currentColor" strokeWidth="1.5" />
                  <path
                    d="M7 6V18M17 6L9 12L17 18"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect x="19" y="19" width="4" height="4" fill="var(--accent)" />
                </svg>
                <span className="font-mono text-sm font-bold tracking-[0.16em] uppercase">
                  KOSH
                </span>
              </a>

              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[var(--ink-muted)]">
                Open-source desktop database IDE built in Rust with GPUI across PostgreSQL, MySQL,
                MariaDB, SQLite, libSQL, DuckDB, MongoDB, Redis, Valkey, ClickHouse, and SQL Server.
              </p>
            </div>

            <div className="mt-7 space-y-3">
              <div className="max-w-[230px]">
                <ThemeSwitcher
                  themeId={themeId}
                  resolvedScheme={resolvedScheme}
                  onChangeTheme={onChangeTheme}
                  compact
                />
              </div>
              <div className="flex flex-col gap-1 pt-1">
                <a
                  href="mailto:dropmail.amit@gmail.com"
                  className="hud-label text-[var(--ink-faint)] hover:text-[var(--ink-strong)] transition-colors"
                >
                  dropmail.amit@gmail.com
                </a>
                <span className="hud-label text-[var(--accent)] tabular-nums">
                  Release v{RELEASE_VERSION} (Beta)
                </span>
              </div>
            </div>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <nav key={col.heading} aria-label={col.heading} className="bg-[var(--canvas)] p-7 md:p-9">
              <p className="hud-label text-[var(--ink-faint)]">{col.heading}</p>
              <ul className="mt-5 flex flex-col gap-3 text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.sectionId ? (
                      <a
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(link.sectionId!);
                        }}
                        className="text-[var(--ink-muted)] hover:text-[var(--ink-strong)] transition-colors"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <a
                        href={link.href}
                        target={link.external ? '_blank' : undefined}
                        rel={link.external ? 'noopener noreferrer' : undefined}
                        className="text-[var(--ink-muted)] hover:text-[var(--ink-strong)] transition-colors"
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col gap-2 border-t border-[var(--hairline)] px-6 py-5 md:flex-row md:items-center md:justify-between md:px-10">
          <p className="hud-label text-[var(--ink-faint)]">
            &copy; {new Date().getFullYear()} Amit Anand (Unstring)
          </p>
          <p className="hud-label text-[var(--ink-faint)]">
            Free &amp; open source · Apache-2.0
          </p>
        </div>
      </div>
    </footer>
  );
}
