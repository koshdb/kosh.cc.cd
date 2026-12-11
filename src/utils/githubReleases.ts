import { useEffect, useState } from 'react';
import {
  GITHUB_RELEASE_URL,
  GITHUB_REPO_URL,
  RELEASE_TAG,
  RELEASE_VERSION,
  SHA256SUMS_URL,
} from './osDetect';

export interface GitHubReleaseAsset {
  name: string;
  size: number;
  sizeMb: string;
  downloadCount: number;
  downloadUrl: string;
  sha256?: string;
  platform: 'macos' | 'linux' | 'windows' | 'source' | 'checksums' | 'other';
  arch: 'arm64' | 'x64' | 'universal' | 'any';
}

export interface LiveGitHubRelease {
  tagName: string;
  version: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  prerelease: boolean;
  body: string;
  highlights: string[];
  assets: GitHubReleaseAsset[];
  checksumsUrl: string;
  totalDownloads: number;
}

export function formatBytesMb(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function classifyReleaseAsset(name: string): Pick<GitHubReleaseAsset, 'platform' | 'arch'> {
  const lower = name.toLowerCase();
  if (lower === 'sha256sums.txt') {
    return { platform: 'checksums', arch: 'any' };
  }
  if (lower.includes('-source.')) {
    return { platform: 'source', arch: 'any' };
  }

  let platform: GitHubReleaseAsset['platform'] = 'other';
  if (
    lower.endsWith('.dmg') ||
    lower.endsWith('.pkg') ||
    lower.includes('apple-darwin') ||
    lower.includes('macos-')
  ) {
    platform = 'macos';
  } else if (
    lower.endsWith('.msi') ||
    lower.endsWith('.exe') ||
    lower.includes('-windows.')
  ) {
    platform = 'windows';
  } else if (
    lower.endsWith('.appimage') ||
    lower.endsWith('.deb') ||
    lower.endsWith('.rpm') ||
    lower.includes('linux-gnu')
  ) {
    platform = 'linux';
  }

  let arch: GitHubReleaseAsset['arch'] = 'any';
  if (lower.includes('universal')) {
    arch = 'universal';
  } else if (lower.includes('aarch64') || lower.includes('arm64')) {
    arch = 'arm64';
  } else if (lower.includes('x86_64') || lower.includes('amd64') || lower.includes('x64')) {
    arch = 'x64';
  }

  return { platform, arch };
}

export function extractReleaseHighlights(markdown: string): string[] {
  if (!markdown) return [];
  return markdown
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('- ') || line.startsWith('* '))
    .map((line) =>
      line
        .replace(/^[-*]\s+/, '')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/`([^`]+)`/g, '$1')
        .trim(),
    )
    .filter(Boolean)
    .slice(0, 12);
}

interface RawGhAsset {
  name?: string;
  size?: number;
  download_count?: number;
  browser_download_url?: string;
  digest?: string;
}

interface RawGhRelease {
  tag_name?: string;
  name?: string;
  published_at?: string;
  html_url?: string;
  prerelease?: boolean;
  draft?: boolean;
  body?: string;
  assets?: RawGhAsset[];
}

export function parseGitHubReleases(rawList: unknown): LiveGitHubRelease[] {
  if (!Array.isArray(rawList)) return [];
  const releases: LiveGitHubRelease[] = [];

  for (const item of rawList as RawGhRelease[]) {
    if (!item || item.draft || !item.tag_name) continue;
    const tagName = String(item.tag_name);
    const version = tagName.replace(/^v/i, '');
    const assets: GitHubReleaseAsset[] = [];
    let totalDownloads = 0;

    for (const rawAsset of item.assets ?? []) {
      if (!rawAsset?.name || !rawAsset.browser_download_url) continue;
      const meta = classifyReleaseAsset(rawAsset.name);
      const dl = Number(rawAsset.download_count ?? 0);
      totalDownloads += dl;
      assets.push({
        name: rawAsset.name,
        size: Number(rawAsset.size ?? 0),
        sizeMb: formatBytesMb(Number(rawAsset.size ?? 0)),
        downloadCount: dl,
        downloadUrl: rawAsset.browser_download_url,
        sha256:
          typeof rawAsset.digest === 'string' && rawAsset.digest.startsWith('sha256:')
            ? rawAsset.digest.slice('sha256:'.length)
            : undefined,
        ...meta,
      });
    }

    const sumsAsset = assets.find((a) => a.platform === 'checksums');
    const body = String(item.body ?? '');

    releases.push({
      tagName,
      version,
      name: String(item.name || `Kosh ${tagName}`),
      publishedAt: String(item.published_at || ''),
      htmlUrl: String(item.html_url || `${GITHUB_REPO_URL}/releases/tag/${tagName}`),
      prerelease: Boolean(item.prerelease),
      body,
      highlights: extractReleaseHighlights(body),
      assets,
      checksumsUrl:
        sumsAsset?.downloadUrl ||
        `${GITHUB_REPO_URL}/releases/download/${tagName}/SHA256SUMS.txt`,
      totalDownloads,
    });
  }

  return releases;
}

export const STATIC_FALLBACK_RELEASES: LiveGitHubRelease[] = [
  {
    tagName: RELEASE_TAG,
    version: RELEASE_VERSION,
    name: `Kosh ${RELEASE_TAG}`,
    publishedAt: '2026-12-11T14:15:49Z',
    htmlUrl: GITHUB_RELEASE_URL,
    prerelease: false,
    body: [
      `## Kosh ${RELEASE_TAG}`,
      '- **Full Type Codecs Across All 11 Engines**: Native binary & spatial WKB/EWKB/WKT decoding for PostgreSQL PostGIS (`geometry`, `geography`), native `point`/`line`/`lseg`/`box`/`path`/`polygon`/`circle`, `numeric`, `inet`/`cidr`, `macaddr`, `timetz`, `interval`, multi-dimensional arrays, ranges, composites, enums, domains, and `pg_vector`; MSSQL temporal + XML + `[MS-SSCLRT]` spatial UDTs; DuckDB geometry/temporal/nested types; MySQL spatial + JSON + BIT; MongoDB BSON type inference + Decimal128/UUID; and ClickHouse typed decoding.',
      '- **Clean Selectable Text, Dual Overlay Scrollbars & Smooth Resizers**: Fixes markdown list-item text & blue inline-code glare across Diagnostics, Crash Reports, History, DDL, Execution Plan, and SQL Diff; paints floating pill scrollbars on top of overflowing X & Y content on hover with zero track gutter; widens panel resizer handles with accurate sync.',
      '- **Lazy SQL Console Persistence (`console_tabs.json`)**: Preserves all open query tabs, SQL buffers, connections, and active database contexts across restarts & auto-updates without waking inactive highlighters or allocating background RAM.',
      '- **Console Connection + DB Picker, `(i)` Hints & Non-Capital Shortcuts**: Adds an interactive Connection Switcher alongside the Database Switcher, tucks shortcuts cleanly behind an `(i)` info popover, normalizes default keybindings to lowercase with modifiers (`Mod+k`, `Mod+Shift+p`, etc.), and adds `Copy as SQL UPDATE` in Data Grid.',
      '- **Smaller Footprint & Native OS Window Controls**: Enables `opt-level = "z"` + full `lto = "fat"` in release builds, bounds table cache to 8 entries, suppresses console popups on Windows (`CREATE_NO_WINDOW`), uses native OS window controls cleanly on macOS, Windows, and Linux X11/Wayland (`app_id = cd.cc.kosh.Kosh`), and ships Zed-style community templates, `SECURITY.md`, and `docs/wiki`.',
    ].join('\n'),
    highlights: [
      'Full Type & Spatial Codecs Across 11 Engines: Native OGC WKB/EWKB/WKT geometry, PostGIS, arrays, ranges, composites, MSSQL UDTs, DuckDB nested types, and MongoDB BSON inference.',
      'Crisp Selectable Text, Hover Overlay Scrollbars & Wide Resizers: Zero gutter tracks, readable diagnostics & diffs, and smooth panel splitters.',
      'Lazy SQL Console Persistence & Connection/DB Switcher: Keeps all query tabs and active DBs across restarts/updates with minimal memory.',
      'Compact Fat-LTO Release & Native Windowing: Smaller installers across macOS, Windows (no console flash), and Linux (app_id cd.cc.kosh.Kosh).',
    ],
    assets: [],
    checksumsUrl: SHA256SUMS_URL,
    totalDownloads: 0,
  },
  {
    tagName: 'v0.2.0-beta.6',
    version: '0.2.0-beta.6',
    name: 'Kosh v0.2.0-beta.6',
    publishedAt: '2026-12-11T09:04:00Z',
    htmlUrl: `${GITHUB_REPO_URL}/releases/tag/v0.2.0-beta.6`,
    prerelease: true,
    body: [
      '## Kosh v0.2.0-beta.6',
      '- **Single-Connection Pooling & Active DB Persistence**: MySQL/MariaDB, PostgreSQL, MSSQL, and MongoDB use strictly bounded single-connection pools with automatic idle reconnect, `USE <db>` / `search_path` restoration, and clean shutdown disconnect.',
      '- **DataGrip & DBeaver Relation Power**: Logical relation inference across SQL & MongoDB (`_id`, `clientId`, `user_id`), `Cmd/Ctrl+Click` and `F4` multi-row jump (`WHERE col IN (...)` & Extended JSON `$in`/`$oid`), statement-at-cursor execution, SQL Console DB switcher, and DataGrip editor shortcuts.',
      '- **Resizable Panels, Adaptive Sizing & Selectable Errors**: Draggable splitters inside Inspector Relations, Micro-Tools, and Rhai Console; live Compact/Standard/Comfortable control sizing; VS Code-style actionable toast notifications; and selectable text across errors, plans, diffs, and history.',
      '- **SOLID & Generic Architecture**: Modular `data_grid/` and `workspace/` panes with clear generic domain/driver/extension/UI crate structure and crash-free panel rendering.',
    ].join('\n'),
    highlights: [
      'Single-Connection Pooling & Active DB Persistence: Zero connection exhaustion with automatic reconnect and USE/search_path recovery.',
      'DataGrip & DBeaver Relation Navigation: Cmd/Ctrl+Click & F4 multi-row relation jump across SQL & MongoDB plus statement-at-cursor execution.',
      'Adaptive Sizing, Splitters & Action Toasts: Resizable Inspector/Tools panes, Compact/Standard/Comfortable widget scaling, and selectable errors/plans.',
      'SOLID Generic Workspace Layout: Modular database-domain, database-drivers, driver-plugin-sdk, extension-runtime, ui-components, and desktop-application crates.',
    ],
    assets: [],
    checksumsUrl: `${GITHUB_REPO_URL}/releases/download/v0.2.0-beta.6/SHA256SUMS.txt`,
    totalDownloads: 0,
  },
  {
    tagName: 'v0.2.0-beta.5',
    version: '0.2.0-beta.5',
    name: 'Kosh v0.2.0-beta.5',
    publishedAt: '2026-12-09T12:37:00Z',
    htmlUrl: `${GITHUB_REPO_URL}/releases/tag/v0.2.0-beta.5`,
    prerelease: true,
    body: [
      '## Kosh v0.2.0-beta.5',
      '- **Workspace Window & Layout Memory (`workspace_layout.json`)**: Automatically remembers window position, size, maximized/fullscreen state, split sizes, dock open/collapsed states, and active panel tabs across restarts.',
      '- **Saved Queries Library (`saved_queries.json`)**: Save (`Cmd/Ctrl+S` / `Cmd/Ctrl+Shift+S`), organize by folder, browse directly in Explorer & Search Everywhere, and reopen with dirty-tab `•` tracking.',
      '- **Native Windows & Linux Desktop Fixes**: Eliminates extra Windows console window (`windows_subsystem = "windows"`), removes duplicate Linux titlebar controls via native OS server decorations, and bundles AppStream metadata (`cd.cc.kosh.Kosh.appdata.xml`).',
      '- **Scroll-Synced DataGrid & Crisp Scrollbars**: Locks header horizontal scroll and pinned `#` column with body scrolling, moves grid metrics into StatusBar, keeps high-contrast scrollbars visible on top across modals and panels, and adds Auto-Detecting Micro-Tools + horizontal scrollable Scope/DDL/Plan/Diff views.',
    ].join('\n'),
    highlights: [
      'Workspace Window & Layout Memory: Remembers bounds, split ratios, dock states, and active panel tabs across restarts.',
      'Saved Queries Library: Cmd/Ctrl+S saving, folder organization, Explorer integration, and dirty-tab indicators.',
      'Native Windows & Linux Polish: No stray console window on Windows, single native titlebar on Linux, zero AppImage warnings.',
      'Synced DataGrid & Auto-Detecting Tools: Header-locked DataGrid scrolling, always-on scrollbars, and horizontal Scope/DDL/Plan/Diff views.',
    ],
    assets: [],
    checksumsUrl: `${GITHUB_REPO_URL}/releases/download/v0.2.0-beta.5/SHA256SUMS.txt`,
    totalDownloads: 0,
  },
  {
    tagName: 'v0.2.0-beta.4',
    version: '0.2.0-beta.4',
    name: 'Kosh v0.2.0-beta.4',
    publishedAt: '2026-12-09T05:39:30Z',
    htmlUrl: `${GITHUB_REPO_URL}/releases/tag/v0.2.0-beta.4`,
    prerelease: true,
    body: [
      '## Kosh v0.2.0-beta.4',
      '- **< 100 MB Footprint & Near-Zero Idle CPU**: `Arc<CatalogSnapshot>` sharing, per-connection `catalog_cache/<id>.json`, lazy bundled font loading, and stripped release binaries.',
      '- **Flattened Native UI**: Removed nested card-in-card chrome across Appearance, Grid, Fonts, Shortcuts, Themes, and DataGrid toolbars.',
      '- **Full Keyboard (`Tab` / `Shift+Tab`) & Autoscroll Navigation**: Unclipped focus rings and complete keyboard focus flow across inputs, sliders, switches, color pickers, theme rows, and modals.',
      '- **Engine-Aware Startup & Zero Warnings**: Avoids running SQL against MongoDB/Redis on startup, fixes embedded icon loading, and passes strict Rust 1.100.1 Clippy checks.',
    ].join('\n'),
    highlights: [
      '< 100 MB Footprint & 0.0% Idle CPU: Arc-shared schema catalogs, per-connection cache files, and on-demand font registration.',
      'Flattened Native UI: Edge-to-edge hairline layouts with clutter-free Appearance, Grid, Font, Shortcut, and Theme panels.',
      'Complete Keyboard Navigation: Unobstructed top-layer focus rings and Tab/Shift+Tab + autoscroll across every control.',
      'Engine-Aware Startup & Cross-Platform Installers: Zero warnings across macOS Universal, Windows (x64 & ARM64), and Linux.',
    ],
    assets: [],
    checksumsUrl: `${GITHUB_REPO_URL}/releases/download/v0.2.0-beta.4/SHA256SUMS.txt`,
    totalDownloads: 0,
  },
  {
    tagName: 'v0.2.0-beta.2',
    version: '0.2.0-beta.2',
    name: 'Kosh v0.2.0-beta.2',
    publishedAt: '2026-12-08T00:02:02Z',
    htmlUrl: `${GITHUB_REPO_URL}/releases/tag/v0.2.0-beta.2`,
    prerelease: true,
    body: [
      '## Kosh v0.2.0-beta.2',
      '- Encrypted Credential Vault (`credentials.vault`): Replaced plaintext secrets with SHA-256-CTR + HMAC-SHA256 authenticated encryption and legacy migration.',
      '- Modal Scrolling & Opaque Overlays: Capture-phase wheel scrolling across all modals plus opaque sticky grid `#` columns under translucent blur modes.',
      '- UI, DataGrid & Explorer Polish: Rounded TitleBar/StatusBar, HSL/Hex visual color picker, SQL backtick/quote autocomplete, and responsive narrow-panel toolbar.',
      '- Cross-Platform Installers: Signed macOS Universal `.dmg`/`.pkg`/`.tar.gz`, Windows `.msi`/`.exe`/`.zip`, and Linux `.deb`/`.rpm`/`.AppImage`.',
    ].join('\n'),
    highlights: [
      'Encrypted Credential Vault (credentials.vault): SHA-256-CTR + HMAC-SHA256 authenticated encryption for connection passwords and tokens.',
      'Modal Scrolling & Opaque Overlays: Smooth wheel scrolling inside modals plus solid opaque sticky columns and popovers.',
      'Smart SQL & MongoDB Tooling: Quoted schema autocomplete, visual HSL/Hex color picker, and narrow-panel wrapping.',
      'Cross-Platform Installers: Full macOS Universal, Windows (x64 & ARM64), and Linux packages with SHA256SUMS verification.',
    ],
    assets: [],
    checksumsUrl: `${GITHUB_REPO_URL}/releases/download/v0.2.0-beta.2/SHA256SUMS.txt`,
    totalDownloads: 0,
  },
  {
    tagName: 'v0.2.0-beta.1',
    version: '0.2.0-beta.1',
    name: 'Kosh v0.2.0-beta.1',
    publishedAt: '2026-12-07T14:20:00Z',
    htmlUrl: `${GITHUB_REPO_URL}/releases/tag/v0.2.0-beta.1`,
    prerelease: true,
    body: '## Kosh v0.2.0-beta.1\n- Native Auto-Updater with live progress & automatic post-update Release Notes.\n- Crash Diagnostics store & one-click GitHub issue reporter.\n- Bundled IBM Plex Sans + Lilex typography and UI Zoom.',
    highlights: [
      'Native Auto-Updater with SHA-256 checksum verification, progress bar, and post-update release notes.',
      'Structured Crash Diagnostics recorder & pre-filled GitHub issue reporting.',
      'Bundled Zed IBM Plex Sans + Lilex fonts and Cmd/Ctrl + =/-/0 UI scaling.',
    ],
    assets: [],
    checksumsUrl: `${GITHUB_REPO_URL}/releases/download/v0.2.0-beta.1/SHA256SUMS.txt`,
    totalDownloads: 0,
  },
];

let cachedReleases: LiveGitHubRelease[] | null = null;

export function useGitHubReleases(): {
  releases: LiveGitHubRelease[];
  latest: LiveGitHubRelease;
  loading: boolean;
  isLive: boolean;
} {
  const [releases, setReleases] = useState<LiveGitHubRelease[]>(
    cachedReleases ?? STATIC_FALLBACK_RELEASES,
  );
  const [loading, setLoading] = useState(!cachedReleases);
  const [isLive, setIsLive] = useState(Boolean(cachedReleases));

  useEffect(() => {
    if (cachedReleases) return;
    let active = true;
    const ctrl = new AbortController();
    fetch('https://api.github.com/repos/koshdb/kosh/releases?per_page=15', {
      headers: { Accept: 'application/vnd.github+json' },
      signal: ctrl.signal,
    })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((json) => {
        const parsed = parseGitHubReleases(json);
        if (active && parsed.length > 0) {
          cachedReleases = parsed;
          setReleases(parsed);
          setIsLive(true);
        }
      })
      .catch(() => {
        // Keep seeded static fallback cleanly on offline / rate-limited requests
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      ctrl.abort();
    };
  }, []);

  return {
    releases,
    latest: releases[0] ?? STATIC_FALLBACK_RELEASES[0],
    loading,
    isLive,
  };
}
