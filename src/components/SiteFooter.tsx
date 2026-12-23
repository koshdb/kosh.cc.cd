import type { SiteRoute } from '../routes';
import type { LiveGitHubRelease } from '../utils/githubReleases';
import {
  GITHUB_RELEASE_URL,
  GITHUB_REPO_URL,
  RELEASE_VERSION,
  SHA256SUMS_URL,
} from '../utils/osDetect';
import { KoshSimpleMark } from './KoshBrand';

interface SiteFooterProps {
  liveRelease?: LiveGitHubRelease;
  onNavigateRoute: (route: SiteRoute, sectionId?: string) => void;
}

export function SiteFooter({ liveRelease, onNavigateRoute }: SiteFooterProps) {
  const activeVersion = liveRelease?.version ?? RELEASE_VERSION;
  const activeReleaseUrl = liveRelease?.htmlUrl ?? GITHUB_RELEASE_URL;
  const activeSumsUrl = liveRelease?.checksumsUrl ?? SHA256SUMS_URL;

  const columns: {
    heading: string;
    links: {
      label: string;
      href: string;
      route?: SiteRoute;
      sectionId?: string;
      external?: boolean;
    }[];
  }[] = [
    {
      heading: 'Product',
      links: [
        { label: 'Overview', href: '/', route: '/' },
        { label: 'Marketplace', href: '/marketplace', route: '/marketplace' },
        { label: 'Drivers', href: '/drivers', route: '/drivers' },
        { label: 'Extensions and themes', href: '/extensions', route: '/extensions' },
        { label: 'Databases & storage', href: '/engines', route: '/engines' },
        { label: 'Customize & Security Vault', href: '/docs', route: '/docs', sectionId: 'vault' },
        { label: 'GPU & Driver Pipeline', href: '/', route: '/', sectionId: 'pipeline' },
      ],
    },
    {
      heading: 'Resources',
      links: [
        { label: 'Release Notes', href: '/releases', route: '/releases' },
        { label: 'Keyboard Shortcuts', href: '/docs', route: '/docs', sectionId: 'shortcuts' },
        { label: 'Rhai Extensions', href: '/docs', route: '/docs', sectionId: 'extensions' },
        { label: 'AI Docs (llms.txt)', href: '/llms.txt', external: true },
      ],
    },
    {
      heading: 'Downloads',
      links: [
        { label: 'All Platforms', href: '/download', route: '/download' },
        { label: 'Package Registries', href: '/download#registries', route: '/download', sectionId: 'registries' },
        { label: 'Complete Asset Matrix', href: '/download#all-release-assets', route: '/download', sectionId: 'all-release-assets' },
        { label: 'Nix Flake', href: `${GITHUB_REPO_URL}/blob/main/flake.nix`, external: true },
      ],
    },
    {
      heading: 'Registries & Trust',
      links: [
        { label: 'Homebrew Tap', href: 'https://github.com/koshdb/homebrew-tap', external: true },
        { label: 'Scoop Bucket', href: 'https://github.com/koshdb/scoop-bucket', external: true },
        { label: 'Chocolatey', href: 'https://community.chocolatey.org/packages/kosh', external: true },
        { label: 'Winget PR #508348', href: 'https://github.com/microsoft/winget-pkgs/pull/508348', external: true },
        { label: 'AppImageHub submission', href: 'https://github.com/AppImage/appimage.github.io/pull/13787', external: true },
        { label: `Latest Release (v${activeVersion})`, href: activeReleaseUrl, external: true },
        { label: 'SHA256SUMS.txt', href: activeSumsUrl, external: true },
      ],
    },
  ];

  return (
    <footer className="border-t border-[var(--hairline)] bg-[var(--canvas)]">
      <div className="mx-auto max-w-[1280px] border-x border-[var(--hairline)]">
        <div className="grid gap-px bg-[var(--hairline)] md:grid-cols-4 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
          <div className="flex flex-col justify-between bg-[var(--canvas)] p-8 md:col-span-4 md:p-10 lg:col-span-1">
            <div>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateRoute('/', 'top');
                }}
                className="inline-flex items-center gap-3 text-[var(--ink-strong)] hover:opacity-80 transition-opacity"
              >
                <KoshSimpleMark className="h-6 w-6 shrink-0" />
                <span className="font-mono text-sm font-bold tracking-[0.16em] uppercase">
                  KOSH
                </span>
              </a>

              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[var(--ink-muted)]">
                Open-source GPU-rendered database workbench built in Rust with GPUI for databases and object storage.
              </p>
            </div>

            <div className="mt-8 flex flex-col gap-1.5">
              <a
                href="mailto:dropmail.amit@gmail.com"
                className="hud-label text-[var(--ink-faint)] hover:text-[var(--ink-strong)] transition-colors"
              >
                dropmail.amit@gmail.com
              </a>
              <span className="hud-label text-[var(--accent)] tabular-nums">
                Current Release · v{activeVersion}
              </span>
            </div>
          </div>

          {columns.map((col) => (
            <nav key={col.heading} aria-label={col.heading} className="bg-[var(--canvas)] p-8 md:p-9">
              <p className="hud-label text-[var(--ink-faint)]">{col.heading}</p>
              <ul className="mt-5 flex flex-col gap-3 text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.route ? (
                      <a
                        href={link.href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigateRoute(link.route!, link.sectionId);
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
