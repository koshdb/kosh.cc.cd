import { RELEASE_VERSION } from './utils/osDetect';

export type SiteRoute = '/' | '/marketplace' | '/drivers' | '/extensions' | '/engines' | '/download' | '/releases' | '/docs';

export interface RouteSeoMeta {
  route: SiteRoute;
  label: string;
  title: string;
  description: string;
  canonical: string;
  jsonLd: Record<string, unknown>;
}

export const SITE_ROUTES: SiteRoute[] = ['/', '/marketplace', '/drivers', '/extensions', '/engines', '/download', '/releases', '/docs'];

export function normalizeRoute(pathname: string): SiteRoute {
  const trimmed = pathname.replace(/\/+$/, '') || '/';
  if (trimmed === '/marketplace' || trimmed === '/drivers' || trimmed === '/extensions') return trimmed;
  if (trimmed === '/engines') return '/engines';
  if (trimmed === '/download') return '/download';
  if (trimmed === '/releases') return '/releases';
  if (trimmed === '/docs') return '/docs';
  return '/';
}

export function getRouteSeoMeta(route: SiteRoute): RouteSeoMeta {
  const origin = 'https://kosh.cc.cd';
  const baseBreadcrumb = (name: string, path: string) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Kosh Home', item: `${origin}/` },
      ...(path === '/'
        ? []
        : [{ '@type': 'ListItem', position: 2, name, item: `${origin}${path}` }]),
    ],
  });

  switch (route) {
    case '/marketplace':
    case '/drivers':
    case '/extensions': {
      const [label, description] = {
        '/marketplace': ['Marketplace', 'Browse Kosh drivers, SQL snippets and themes. Check source revisions and permissions or register a driver, plugin or package.'],
        '/drivers': ['Database drivers', 'Find the Kosh driver for your database, check the protocol and see how to connect from the desktop app.'],
        '/extensions': ['Extensions and themes', 'Preview light and dark Kosh themes. Download the open SQL Essentials extension and check its SHA-256 digest.'],
      }[route];
      return {
        route, label, description,
        title: label + ' — Kosh',
        canonical: origin + route,
        jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: label, description, url: origin + route },
      };
    }
    case '/engines':
      return {
        route,
        label: 'Engines',
        title: '11 Supported Database Engines — Kosh Rust & GPUI IDE',
        description:
          'Native compiled Rust database drivers for PostgreSQL, MySQL, MariaDB, SQLite, libSQL/Turso, DuckDB, MongoDB, Redis, Valkey, ClickHouse, and SQL Server without Electron or JVM overhead.',
        canonical: `${origin}/engines`,
        jsonLd: baseBreadcrumb('11 Database Engines', '/engines'),
      };
    case '/download':
      return {
        route,
        label: 'Download',
        title: `Download Kosh v${RELEASE_VERSION} — Installers & Package Registries`,
        description:
          'Download native Kosh binaries (.dmg, .pkg, .AppImage, .deb, .rpm, .msi, .msix) or install via Homebrew tap, Scoop bucket, Chocolatey, Winget, Nix, AUR, and SHA-256 verification.',
        canonical: `${origin}/download`,
        jsonLd: baseBreadcrumb('Download Kosh', '/download'),
      };
    case '/releases':
      return {
        route,
        label: 'Releases',
        title: `Release Notes & Version History — Kosh IDE`,
        description:
          'Full live release archive, changelogs, artifact sizes, and cryptographic SHA256SUMS for every Kosh desktop release fetched straight from GitHub.',
        canonical: `${origin}/releases`,
        jsonLd: baseBreadcrumb('Releases & Changelog', '/releases'),
      };
    case '/docs':
      return {
        route,
        label: 'Docs',
        title: 'Documentation, Keyboard Shortcuts & Credential Vault — Kosh IDE',
        description:
          'Learn Kosh keyboard shortcuts, encrypted credentials.vault security architecture, Pure-Rust Rhai extension scripting, cross-platform package registries, auto-updates, and diagnostics.',
        canonical: `${origin}/docs`,
        jsonLd: baseBreadcrumb('Documentation', '/docs'),
      };
    case '/':
    default:
      return {
        route: '/',
        label: 'Home',
        title: 'Kosh — Native Rust & GPUI Multi-Database IDE',
        description:
          'Open-source GPU-accelerated desktop IDE built in Rust with GPUI across 11 engines: PostgreSQL, MySQL, MariaDB, SQLite, libSQL/Turso, DuckDB, MongoDB, Redis, Valkey, ClickHouse & SQL Server.',
        canonical: `${origin}/`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: 'Kosh',
          url: `${origin}/`,
          downloadUrl: `${origin}/download`,
          applicationCategory: 'DeveloperApplication',
          applicationSubCategory: 'Database Client',
          operatingSystem: 'macOS, Linux, Windows',
          softwareVersion: RELEASE_VERSION,
          license: 'https://www.apache.org/licenses/LICENSE-2.0',
          isAccessibleForFree: true,
          codeRepository: 'https://github.com/koshdb/kosh',
          author: {
            '@type': 'Person',
            name: 'Amit Anand',
            alternateName: 'Unstring',
            url: 'https://github.com/Unstring',
          },
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
      };
  }
}
