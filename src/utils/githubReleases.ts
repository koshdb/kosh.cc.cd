import { useEffect, useState } from 'react';
import {
  GITHUB_RELEASE_URL,
  GITHUB_REPO_URL,
  RELEASE_BASE_URL,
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
  if (bytes < 1024 * 100) return `${(bytes / 1024).toFixed(1)} KB`;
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
    lower.endsWith('.msix') ||
    lower.endsWith('.nupkg') ||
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

function makeFallbackAsset(
  name: string,
  size: number,
  sha256?: string,
): GitHubReleaseAsset {
  const meta = classifyReleaseAsset(name);
  return {
    name,
    size,
    sizeMb: formatBytesMb(size),
    downloadCount: 0,
    downloadUrl: `${RELEASE_BASE_URL}/${name}`,
    sha256,
    ...meta,
  };
}

export const STATIC_FALLBACK_ASSETS_V054: GitHubReleaseAsset[] = [
  makeFallbackAsset('Kosh-0.5.4-universal.dmg', 56446189, '2249a9509deb447e4e9c3e60ec8cdf1a9a6329d24bbaeb87bdf0677eb949d3b4'),
  makeFallbackAsset('Kosh-0.5.4-universal.pkg', 50923092, '23f5f115fed689b3e27a86fbc04137168e726c694fb242bbc69b63aa8dfc75b4'),
  makeFallbackAsset('Kosh-0.5.4-macos-universal.tar.gz', 50922132, '3516807967bac5a5cad2d5951c2fe79e5bf5ba53d357f5dd0bba5914f438217c'),
  makeFallbackAsset('Kosh-0.5.4-aarch64-apple-darwin.tar.gz', 24219823, 'c817f43a9cd88e4324c39726e492846e66bf5d4f59292620c6eea872d4d59ed1'),
  makeFallbackAsset('Kosh-0.5.4-x86_64-apple-darwin.tar.gz', 25284306, 'a7449b7f0ea1e060a5b6623ce703de3b22a5d0b3928772988b2841677486dc96'),
  makeFallbackAsset('Kosh-0.5.4-x86_64.msi', 21463040, '456c744e0f7a6c654c0cfbec1397299ed2d910aeecb45cb668a03ac3ad218971'),
  makeFallbackAsset('Kosh-0.5.4-aarch64.msi', 20762624, '17cd6f950634deccc518cdc72f682f5b9b71a432db2a2c88265b80b2656dcfaf'),
  makeFallbackAsset('Kosh-0.5.4-x86_64.msix', 26266491, '4deb649c6b2bc35fb5b6d6135a624053587846effb17b97efb5fa172621ee860'),
  makeFallbackAsset('Kosh-0.5.4-aarch64.msix', 25816695, 'e04db107604a6619260aba7005f5afc45d8019e6c3bc9eec50f6ce76b496e703'),
  makeFallbackAsset('Kosh-0.5.4-x86_64-setup.exe', 25867905, '59cb858735dcd27e5fa8e47b436b97cf5d9a509c7a7f3d1b1eb533c3a223bac3'),
  makeFallbackAsset('Kosh-0.5.4-x86_64-windows.zip', 26065476, 'e8993b57a0467b21ccbf21ff4b68e778f2fb24f84d644461a7ace377a7e6e1ce'),
  makeFallbackAsset('Kosh-0.5.4-aarch64-windows.zip', 25712413, '42a600feb9ed5747d471790e0066919c8325a3db034a5839cba0ab1895b54c29'),
  makeFallbackAsset('kosh.0.5.4.nupkg', 3472, '65e5d281aff3c432607703f2412a715e8896932e76583f5874a75a98f0752bde'),
  makeFallbackAsset('Kosh-0.5.4-x86_64.AppImage', 27064824, '738b67fd0c3041540ccb1ccc8559bb2afdc019789306759894e90117f3e71a61'),
  makeFallbackAsset('Kosh-0.5.4-aarch64.AppImage', 26491400, 'e8af4e356273fa440ee9a25f1dc784d63c80f620909de38ced2827b2876c18b5'),
  makeFallbackAsset('Kosh-0.5.4-amd64.deb', 20179316, '79bded6491b68675b0f1ae8b0a417f8e5932864e63a306761ac47e2712b1febf'),
  makeFallbackAsset('Kosh-0.5.4-arm64.deb', 18951548, 'fed84d37939c554264c5e9ebad2be903b119b7c17a626ec32d504b9f0fbcdef7'),
  makeFallbackAsset('Kosh-0.5.4-x86_64.rpm', 21751201, '91ebc569c85cb8ac59734b81d18580507032a6c2f986ebaa3715fe5583aa08b6'),
  makeFallbackAsset('Kosh-0.5.4-aarch64.rpm', 21944241, '2c6eaf76e55ccbd5a19357fd143a8dac62c74e5c279c0c53bbdf8589fc3d4002'),
  makeFallbackAsset('Kosh-0.5.4-x86_64-unknown-linux-gnu.tar.gz', 28922347, '9348d18a49691090b12193f4b1a9fac43bff6d6f7b22a9e18cb4f1f1ac8e8f9e'),
  makeFallbackAsset('Kosh-0.5.4-aarch64-unknown-linux-gnu.tar.gz', 28214008, '75c1da6ecee4c7645ed0616619a2a807acc25a8e2ba540710c7fc3ff139d6c07'),
  makeFallbackAsset('Kosh-0.5.4-source.tar.gz', 5850268, '13ec4ee5601ef02f116a704deb92acbe9ae3c9d7ad608f84717261204c93ed09'),
  makeFallbackAsset('Kosh-0.5.4-source.zip', 6123015, 'fda956be227acf5d8fe9657ff7e2ffc996cdbda675bea60bfe4ac920a141e491'),
  makeFallbackAsset('SHA256SUMS.txt', 2153),
];

export const STATIC_FALLBACK_RELEASES: LiveGitHubRelease[] = [
  {
    tagName: RELEASE_TAG,
    version: RELEASE_VERSION,
    name: `Kosh ${RELEASE_TAG}`,
    publishedAt: '2026-12-16T11:47:25Z',
    htmlUrl: GITHUB_RELEASE_URL,
    prerelease: false,
    body: [
      `## Kosh ${RELEASE_TAG}`,
      '- **Universal Cross-Platform Distribution & Package Registries**: Published live `koshdb/homebrew-tap` (`brew install --cask koshdb/tap/kosh`) and `koshdb/scoop-bucket` (`scoop install kosh`), pushed Chocolatey `kosh.0.5.4.nupkg`, and submitted Winget (`cd.cc.kosh.Kosh` 1.10.0), Flathub (`25.08` offline Cargo build), and AppImageHub manifests alongside Arch AUR (`kosh` / `kosh-bin`), Snapcraft, and Nix Flake definitions.',
      '- **Windows MSIX Store & Portable Packages**: Added `x64` and `arm64` MSIX packages with fixed UAP schema manifests (`makeappx.exe`), MSI `ProductCode` metadata extraction, and NSIS/ZIP archives.',
      '- **Ubuntu 22.04+ Linux Compatibility & AppStream Metainfo**: Built Linux `x86_64` and `aarch64` `.deb`, `.rpm`, `.AppImage`, and `.tar.gz` targets on Ubuntu 22.04 (`glibc 2.35+` max) with pedantic AppStream metainfo (`cd.cc.kosh.Kosh.metainfo.xml`).',
      '- **macOS Universal DMG & Auto-Updater Parity**: Sized Universal macOS HFS+ DMG cleanly across Apple Silicon (`arm64`) and Intel (`x86_64`) alongside `.pkg` and `.tar.gz` bundles.',
    ].join('\n'),
    highlights: [
      'Cross-Platform Package Registries: Live koshdb/homebrew-tap & koshdb/scoop-bucket, Chocolatey nupkg push, plus Winget, Flathub, AppImageHub, AUR, Snapcraft & Nix support.',
      'Windows x64 & ARM64 MSIX + MSI Metadata: Added MSIX Store bundles with valid UAP schemas and automated MSI ProductCode extraction.',
      'Ubuntu 22.04+ Linux Compatibility & AppStream: Built x86_64 & aarch64 DEB/RPM/AppImage packages targeting glibc 2.35+ with validated AppStream metainfo.',
      'macOS Universal DMG & Auto-Updater Parity: Reliable Universal DMG sizing alongside PKG and per-arch macOS archives with SHA256SUMS verification.',
    ],
    assets: STATIC_FALLBACK_ASSETS_V054,
    checksumsUrl: SHA256SUMS_URL,
    totalDownloads: 0,
  },
  {
    tagName: 'v0.5.3',
    version: '0.5.3',
    name: 'Kosh v0.5.3',
    publishedAt: '2026-12-16T05:51:55Z',
    htmlUrl: `${GITHUB_REPO_URL}/releases/tag/v0.5.3`,
    prerelease: false,
    body: [
      '## Kosh v0.5.3',
      '- **Fixed Data Grid Row Rendering, Page Parameters & Empty-State Feedback**: Fixed flex layout collapse on the virtualized Data Grid body (`v_flex()` + `size_full()` across normal, transposed, and JSON/Text viewers) and fixed the swapped `fetch_table_page_where(offset, limit)` arguments that skipped the first 200 rows; added native `Refresh` (`Cmd/Ctrl+R`), `Server WHERE IS NULL` / `IS NOT NULL`, and clear empty-result indicators.',
      '- **Single-Tab Hidden Panel Actions & Native `WHERE` Typography**: Stabilized slim single-tab panel headers (`19px` borderless grip with non-shifting, always-clickable `Minimize`, `Fullscreen/Zoom`, and `Close` buttons); matched the `WHERE` bar font family and proportional scale natively to the rest of the IDE toolbar.',
      '- **Database-Aware Query History & Driver Reliability**: Persisted `connection_id`, `connection_name`, and `database_name` in Query History (`history.json`) with `[Connection · Database]` badges, search filtering, 1-click Re-run, and automatic connection/DB switching; fixed MySQL `Connection to the server is closed.` mid-stream reconnects and `1040` retry backoff, added relaxed JS/mongosh object parsing (`{ find: \'users\', // comments }`) for MongoDB, and added pre-flight cross-engine syntax guards.',
      '- **Verified Low-RAM Footprint & CI**: Measured `57 MB` clean / `97 MB` on real macOS workspace copy (`footprint -s`), and passed `169` workspace tests with zero Clippy warnings.',
    ].join('\n'),
    highlights: [
      'Fixed Data Grid Table Body & Paging Parameters: Resolved virtualized list flex collapse across normal, transposed, and viewer modes plus swapped offset/limit arguments, with Refresh (Cmd/Ctrl+R) and IS NULL filters.',
      'Single-Tab Hidden Header Actions & Native WHERE Scaling: Stabilized 19px borderless single-tab grip handles with non-shifting Minimize, Zoom, and Close buttons plus native toolbar font/size alignment.',
      'Database-Aware Query History & Driver Resilience: Saved connection and database names in history.json with 1-click Re-run, MySQL mid-stream reconnects + 1040 backoff, relaxed MongoDB JS parsing, and pre-flight cross-engine syntax guards.',
      'Sub-100 MB Verified Memory Footprint: Measured 57 MB clean and 97 MB on a full real workspace copy with 169 passing tests and zero Clippy warnings.',
    ],
    assets: [],
    checksumsUrl: `${GITHUB_REPO_URL}/releases/download/v0.5.3/SHA256SUMS.txt`,
    totalDownloads: 0,
  },
  {
    tagName: 'v0.5.2',
    version: '0.5.2',
    name: 'Kosh v0.5.2',
    publishedAt: '2026-12-15T21:06:06Z',
    htmlUrl: `${GITHUB_REPO_URL}/releases/tag/v0.5.2`,
    prerelease: false,
    body: [
      '## Kosh v0.5.2',
      '- **Lazy Tab Hydration & Sub-70 MB Real-Workspace Footprint**: Background persisted SQL console tabs defer creating heavyweight editor and grid entities until focused (with LRU idle pruning), measuring 40 MB clean `footprint -s` and 69 MB on a real 5-connection, 102-tab macOS workspace (`111.4M` peak vs `458M` in `v0.5.1`).',
      '- **Fixed Data Grid `WHERE`, Export & Anchored Popovers**: Preserved restored tab IDs during hydration so `WHERE` filtering and progressive paging always reach their tab; added `Server WHERE != This Value`, quoted column identifiers, Downloads export (`CSV`/`JSON`/`SQL`/`Markdown`), anchored popovers with outside-click dismissal, and normal/transposed grid overflow clipping.',
      '- **Keyboard Focus Recovery, Modal Backdrop Dismissal & Error Reconnect**: Updated workspace keybinding contexts (`KoshWorkspace`) and mounted-focus validation so repeated `Cmd/Ctrl+P`, `Cmd/Ctrl+K`, and modal dismiss flows never lose focus; dismissed modals cleanly on outside clicks and added 1-click `Reconnect` in disconnected query error banners.',
      '- **Uniform Controls, Smart Single-Tab Grip & CI Verification**: Fixed dropdown-caret button sizing, normalized proportional input/button/badge text scaling, enabled smart single-tab grip handles across `TabBar` panels, and passed `167` workspace tests with zero Clippy warnings.',
    ].join('\n'),
    highlights: [
      'Lazy Console Tab Hydration (< 70 MB Real Workspace): 40 MB clean and 69 MB with 5 saved connections & 102 persisted tabs on macOS (`111.4M` peak vs `458M` in v0.5.1).',
      'Reliable Data Grid WHERE, Downloads Export & Anchored Popovers: Preserved restored tab IDs, Server WHERE != Value, CSV/JSON/SQL/Markdown export, outside-click dismissal, and strict grid clipping.',
      'Repeated Cmd/Ctrl+P & Focus Recovery + Backdrop Dismissal: Validated mounted focus handles across every modal close, clicked backdrops dismiss cleanly, and disconnected errors offer 1-click Reconnect.',
      'Native Text Scaling & Smart Single-Tab Header Grip: Normalized input/button/badge scaling, enabled slim 8px grips on single-tab TabBar panels, and verified 167 tests with zero Clippy warnings.',
    ],
    assets: [],
    checksumsUrl: `${GITHUB_REPO_URL}/releases/download/v0.5.2/SHA256SUMS.txt`,
    totalDownloads: 0,
  },
  {
    tagName: 'v0.5.1',
    version: '0.5.1',
    name: 'Kosh v0.5.1',
    publishedAt: '2026-12-15T19:01:24Z',
    htmlUrl: `${GITHUB_REPO_URL}/releases/tag/v0.5.1`,
    prerelease: false,
    body: [
      '## Kosh v0.5.1',
      '- **Schema-Aware `WHERE` Assist (`Ctrl+Space`), Table Presets & Column Freezing**: Context-aware `WHERE` / MongoDB filter suggestions (columns, PK/FK hints, typed operators incl. PostgreSQL `ILIKE`, recent filter history), right-click column header context menu (`Sort`, `Auto-Fit`, `Copy Column Name`, `Freeze First 1..6 Columns`), table style presets (`Kosh Modern`, `Kosh Classic`, `DBeaver`, `DataGrip`), Boolean Checkbox/Pill styles, custom `NULL` text, configurable grid rules, zebra striping, and Status Bar selection aggregates (`Sum`, `Avg`, `Min..Max`, `Distinct`).',
      '- **Smart Slim Single-Tab Headers & Clean Auto Tab Shelf**: Single-tab dock panels render an 8px draggable grip pill that expands cleanly to a 22px header on hover (`slim` default, or `compact` / `always`), reclaiming 24px of workspace height while preserving drag-and-drop and minimize/zoom controls; Tab Icon Shelf defaults to `"auto"` (appearing only when panels/tabs are minimized) and excludes active SQL Console tabs unless opted in.',
      '- **Interactive Transposed Resizing, Active-Only Linking & Destructive SQL Guard**: Drag `Field \\ Row` and `#N` record column borders directly in Transposed view (or use inline steppers / Studio sliders) to customize Field width (`120..520 px`), Record width (`100..640 px`), and Row height (`22..96 px`); prevent background events from stealing tabs or expanding hidden panels unless active and open; confirm `DROP`, `TRUNCATE`, `FLUSHALL`/`FLUSHDB`, and `DELETE`/`UPDATE` without `WHERE` before execution.',
      '- **Hardened Reliability & Footprint**: Eliminated slider min/max clamping panic on startup, zero `clippy -- -D warnings` diagnostics, 165 passing workspace tests, and ~59 MB clean `footprint -s` macOS physical memory footprint.',
    ].join('\n'),
    highlights: [
      'Schema WHERE Assist, Table Style Presets & Column Freezing: Ctrl+Space typed filter suggestions, Kosh/DBeaver/DataGrip styles, Checkbox Booleans, 1-6 frozen columns, and Status Bar selection aggregates.',
      'Smart Slim Single-Tab Headers & Clean Auto Shelf: Reclaims 24px header space on single-tab panels with hover drag/minimize grips and shows the Tab Icon Shelf automatically only when items are minimized.',
      'Interactive Transposed Sizing, Active-Only Linking & Destructive SQL Guard: Drag transposed borders or sliders, stop background panel focus stealing, and guard DROP/TRUNCATE/unfiltered DELETE or UPDATE.',
      'Hardened Startup & Sub-60 MB Clean Footprint: Fixed linear slider min/max clamping panic, zero Clippy warnings, 165 passing workspace tests, and 59 MB clean macOS footprint.',
    ],
    assets: [],
    checksumsUrl: `${GITHUB_REPO_URL}/releases/download/v0.5.1/SHA256SUMS.txt`,
    totalDownloads: 0,
  },
  {
    tagName: 'v0.4.1',
    version: '0.4.1',
    name: 'Kosh v0.4.1',
    publishedAt: '2026-12-15T13:36:12Z',
    htmlUrl: `${GITHUB_REPO_URL}/releases/tag/v0.4.1`,
    prerelease: false,
    body: [
      '## Kosh v0.4.1',
      '- **Data Grid Transpose (`Mod+Shift+t`), Top `WHERE` Bar (`Mod+Shift+w`), Column Jumper (`Mod+Shift+l`) & Concurrent Progressive Scroll Paging**: Flip rows and columns into an interactive Transposed View, filter server pages directly with SQL `WHERE` clauses (`fetch_table_page_where` across all 9 drivers), jump across wide tables by column name/type, restrict `Shift`/drag/select-all strictly to visible filtered rows while keeping filter selections across toggles, and stream scroll batches progressively (200-row default, 5000-row cap) alongside SQL Console execution without query collisions.',
      '- **Universal `Mod+f` Find & Always-Visible Local Filter Bars**: Focus inline find/filter controls across Explorer, SQL Console (adaptive `SearchPanel`), Data Grid, Execution Plan, Staged SQL Diff, History, Inspector & FK, DDL & Routines, Tools & Rhai, and UI & Theme Studio, while stabilizing Tree-sitter SQL syntax highlighting across edits with full-parse fallback.',
      '- **Dockable Tab Icon Shelf, Minimize/Restore & Compact Toolbars**: Dock an icon strip (`left`/`top`/`bottom`/`right`/`hidden`) displaying all workspace panels plus open and minimized query tabs with dirty/active badges, minimize dock panels or console tabs with full layout persistence, and switch toolbar density (`icons`/`compact`/`full`) with a live Connection / DB / Schema / Table context strip.',
      '- **3-Layer Expandable Settings Tree (`L0 ROOT -> L1 -> L2`)**: Reorganizes UI & Theme Studio into Root essential controls -> expandable branches -> fine-grained leaf controls with live cross-panel search and sub-100 MB physical footprint (~86 MB `footprint -s`, zero `clippy -- -D warnings` warnings, all 161 workspace tests passing).',
    ].join('\n'),
    highlights: [
      'Data Grid Transpose, Top WHERE Filter Bar & Wide Column Search: Flip rows/columns, run native WHERE filtering across all drivers, jump wide columns, and stream progressive scroll batches.',
      'Universal Mod+f Find & Local Filter Bars: Instant local filtering across every workspace panel, adaptive editor SearchPanel, and stabilized Tree-sitter SQL highlighting.',
      'Dockable Tab Icon Shelf & Minimize/Restore: Dock left/top/bottom/right icon shelf with active/dirty/minimized indicators, icon-first toolbars, and context strip.',
      '3-Layer Expandable Settings Tree & < 100 MB Footprint: Root -> Branch -> Leaf customization tree with live search and 86 MB measured physical footprint.',
    ],
    assets: [],
    checksumsUrl: `${GITHUB_REPO_URL}/releases/download/v0.4.1/SHA256SUMS.txt`,
    totalDownloads: 0,
  },
  {
    tagName: 'v0.3.1',
    version: '0.3.1',
    name: 'Kosh v0.3.1',
    publishedAt: '2026-12-11T18:22:32Z',
    htmlUrl: `${GITHUB_REPO_URL}/releases/tag/v0.3.1`,
    prerelease: false,
    body: [
      '## Kosh v0.3.1',
      '- **Sub-100 MB Foreground & Stress RAM Footprint**: Eliminates the 16.2 MB Tree-sitter `ts_query_new` large-zone spike via O(visible tokens) SQL AST highlighting, shrinks idle Metal path scratch textures by clustering non-adjacent UI strips (~10 MB -> <1 MB), adopts memoryless Apple Silicon MSAA render targets, caps CAMetalLayer drawables to 2, removes the 1-second 120 Hz no-op re-present spin, trims single-chunk GPUI element arenas (512 KB) and frame maps, deduplicates SQLite/query caches, strips unused startup font weight copies, and removes `sysinfo` via native Mach/procfs/Win32 RSS telemetry (~89-90 MB steady foreground, ~97 MB stress).',
      '- **Virtualized High-Scale Data Grid, Explorer & History**: Adds horizontal column virtualization (`visible_col_window`) alongside row virtualization for 100+ column tables, virtualizes the Explorer tree (`uniform_list` + `ExplorerRowSpec`) across hundreds of tables, virtualizes Query History, makes Calendar/Time pickers lazy, and eliminates per-item heavy Markdown text views across Diagnostics, Crash Reports, and History.',
      '- **Restored Vertical/Horizontal Scrolling & Floating Overlay Handlers**: Fixes `Scrollable` container flex sizing across `Both` and `Vertical` axes so Explorer, Appearance Studio, Inspector, Tools, DDL, and modals scroll cleanly even on compact screens, hides scrollbar tracks so only floating overlay thumbs appear over content, and adds outer slider thumb padding so 0%/100% handles never clip.',
      '- **Unified Security & Multi-Engine Intelligence**: Keeps all database drivers, native binary/spatial codecs, encrypted credential vaulting, SQL/MongoDB autocomplete, and Zed-style community docs and templates cleanly tested (`cargo clippy -- -D warnings` with zero warnings across workspace).',
    ].join('\n'),
    highlights: [
      'Sub-100 MB Foreground & Stress RAM Footprint: O(visible tokens) SQL AST highlighting, clustered Metal path scratch strips, memoryless MSAA targets, and trimmed arenas (~89-90 MB steady, ~97 MB stress).',
      'Virtualized High-Scale Data Grid, Explorer & History: Column + row virtualization for 100+ column grids, virtual Explorer trees, and lightweight log/history lists.',
      'Restored Dual-Axis Scrolling & Floating Handlers: Clean overflow scrolling across Explorer, Studio, Inspector, Tools, DDL, and modals with zero track gutter.',
      'Unified Security & Zero-Warning Workspace: Keeps all 11 engines, spatial/type codecs, encrypted credentials.vault, and cross-platform builds warning-free.',
    ],
    assets: [],
    checksumsUrl: `${GITHUB_REPO_URL}/releases/download/v0.3.1/SHA256SUMS.txt`,
    totalDownloads: 0,
  },
  {
    tagName: 'v0.2.1',
    version: '0.2.1',
    name: 'Kosh v0.2.1',
    publishedAt: '2026-12-11T14:15:49Z',
    htmlUrl: `${GITHUB_REPO_URL}/releases/tag/v0.2.1`,
    prerelease: false,
    body: [
      '## Kosh v0.2.1',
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
    checksumsUrl: `${GITHUB_REPO_URL}/releases/download/v0.2.1/SHA256SUMS.txt`,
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
