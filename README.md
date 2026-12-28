# Kosh Website (`kosh.cc.cd`)

Official website, documentation hub, live release portal, and machine-readable installer manifest for **Kosh** — the native **Rust + GPUI** multi-database IDE.

- **Live Website**: [https://kosh.cc.cd](https://kosh.cc.cd)
- **Desktop IDE Repository**: [`koshdb/kosh`](https://github.com/koshdb/kosh)
- **Latest Release**: [`v0.6.4`](https://github.com/koshdb/kosh/releases/tag/v0.6.4) · [`SHA256SUMS.txt`](https://github.com/koshdb/kosh/releases/download/v0.6.4/SHA256SUMS.txt)
- **License**: [`Apache-2.0`](LICENSE) — Copyright 2026 Amit Anand

---

## Site Routes & Pre-Rendered Pages

| Route | Purpose |
| --- | --- |
| [`/`](https://kosh.cc.cd/) | Product overview, interactive 3D architecture pipeline, benchmarks, security vault, FAQ, OS-detected installer card, and quick registry links |
| [`/engines`](https://kosh.cc.cd/engines) | Native Rust drivers and connection options (PostgreSQL, MySQL, MariaDB, SQLite, libSQL/Turso, DuckDB, MongoDB, Redis, Valkey, ClickHouse, SQL Server, read-only Amazon S3) |
| [`/download`](https://kosh.cc.cd/download) | Interactive OS/Arch installer picker, [`#registries`](https://kosh.cc.cd/download#registries) 12-channel registry directory, and [`#all-release-assets`](https://kosh.cc.cd/download#all-release-assets) full SSR asset matrix (`24` files) |
| [`/releases`](https://kosh.cc.cd/releases) | Live GitHub Releases timeline, changelog highlights, and offline fallback archive |
| [`/docs`](https://kosh.cc.cd/docs) | Keyboard shortcuts, `credentials.vault` security, Pure-Rust Rhai extensions, auto-updater, and packaging/checksum verification guide |

### Machine-Readable, SEO & Ownership Endpoints

| Endpoint | Role |
| --- | --- |
| [`/release-manifest.json`](https://kosh.cc.cd/release-manifest.json) | Auto-updater fallback metadata and verified SHA-256 checksums (`v0.6.4`) |
| [`/llms.txt`](https://kosh.cc.cd/llms.txt) & [`/llms-full.txt`](https://kosh.cc.cd/llms-full.txt) | Structured technical overview and registry directory for AI assistants |
| [`/sitemap.xml`](https://kosh.cc.cd/sitemap.xml) & [`/robots.txt`](https://kosh.cc.cd/robots.txt) | Search crawler indexing rules and route sitemap |
| [`/.well-known/org.flathub.VerifiedApps.txt`](https://kosh.cc.cd/.well-known/org.flathub.VerifiedApps.txt) | Flathub verified domain token (`text/plain; charset=utf-8` via `public/_headers`) |

---

## Package Registries Indexed on This Site

| Registry / Channel | Command / Target | Link |
| --- | --- | --- |
| **Homebrew Cask Tap** (macOS) | `brew install --cask koshdb/tap/kosh` | [`koshdb/homebrew-tap`](https://github.com/koshdb/homebrew-tap) |
| **Scoop Bucket** (Windows) | `scoop bucket add koshdb https://github.com/koshdb/scoop-bucket && scoop install kosh` | [`koshdb/scoop-bucket`](https://github.com/koshdb/scoop-bucket) |
| **Chocolatey** (Windows, approved) | `choco install kosh` | [`community.chocolatey.org/packages/kosh`](https://community.chocolatey.org/packages/kosh) |
| **WinGet** (Windows, PR open) | Awaiting contributor agreement and review | [`microsoft/winget-pkgs#508348`](https://github.com/microsoft/winget-pkgs/pull/508348) |
| **AppImageHub** (Linux) | Portable `Kosh-0.6.4-x86_64.AppImage` | [AppImageHub listing](https://appimage.github.io/Kosh/) |
| **Flatpak** (Linux x86-64) | Standalone bundle with included drivers and a separate SHA-256 file | [Download and verify](https://kosh.cc.cd/download/#registries) |
| **Nix Flake** (Linux) | `nix run github:koshdb/kosh` | [`flake.nix`](https://github.com/koshdb/kosh/blob/main/flake.nix) |
| **Debian / Fedora / AUR / Snap / Cargo / MSIX** | Listed with links & commands on `/download#registries` | [`src/utils/registries.ts`](src/utils/registries.ts) |

---

## Stack & Repository Layout

- **Framework & Styling**: React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Plus Jakarta Sans + DM Sans + JetBrains Mono, strictly calibrated Dark & Light themes.
- **3D & Motion**: Three.js (`HeroShaderCanvas`, `PipelineStageCanvas`), GSAP + ScrollTrigger, Lenis, Lucide icons, with static SSR HTML pre-rendering via `src/entry-server.tsx` and `scripts/prerender.mjs`.
- **Key Source Files**:
  - `src/utils/registries.ts` & `src/components/PackageRegistriesSection.tsx`: Single-source registry directory & responsive table.
  - `src/utils/osDetect.ts` & `src/utils/githubReleases.ts`: OS/architecture detection, fallback release catalog, and live GitHub API hydration.
  - `src/routes.ts` & `index.html`: Per-route SEO meta tags, `BreadcrumbList`, `SoftwareApplication`, and `FAQPage` JSON-LD schemas.

---

## Development, Testing & Deployment

```bash
# Install dependencies & start local dev server
npm install
npm run dev

# Type-check, run all unit tests (src/utils/*.test.ts), and pre-render SSR bundle
npm run lint
npm test
npm run build

# Verify pinned sources, type-check, test and rebuild before a direct deployment
npm run verify && npx wrangler pages deploy dist --project-name=kosh-cc-cd --branch=main
```

## Updating downloads

After GitHub publishes a stable release, run `npm run release:sync -- vX.Y.Z` with its actual tag.
The script checks each entry in SHA256SUMS.txt against its GitHub asset digest, then updates
the updater manifest, download metadata, package version and documentation. Run
`npm run verify` before deploying. Check registry review
statuses independently because a GitHub release does not imply registry approval.

## Marketplace sources

After deployment finishes, run `node scripts/check-deployment.mjs https://kosh.cc.cd` from the same build directory. For a preview, pass the preview origin instead. This checks the JavaScript and CSS bytes with the browser’s Origin header and checks that a missing module gets a 404. Keep `public/404.html` in the build so missing files cannot resolve to the home page.

Use the same verification for previews and production. If a pinned source is unavailable, keep the last successful deployment live. A failed check stops publication. Retain previous SQL pack directories when adding a new digest so that an open page can still download the exact bytes it lists.

The Cloudflare zone redirect for `extensions.kosh.cc.cd` belongs in Redirect Rules. Its target is `https://kosh.cc.cd/marketplace/`. Pages path redirects apply to all hostnames on this project.

The [marketplace](https://kosh.cc.cd/marketplace) keeps the [catalog](https://kosh.cc.cd/catalog.json) separate from the [registry](https://kosh.cc.cd/registry.json). The catalog lists desktop driver families, theme previews and data packs. The registry links to pinned revisions under each publisher's namespace. A registration grants no permissions and does not install code.

Read the [registration guide](https://github.com/koshdb/registry/blob/main/CONTRIBUTING.md) before submitting a driver, plugin or package.

For a snapshot update, review the upstream [registry](https://github.com/koshdb/registry) commit, write its full 40-character lowercase revision to `registry.lock` on one line and copy that revision's `index.json` to `src/utils/registry.json` byte for byte. Run `node scripts/check-registry.mjs` to compare the snapshot with the pinned upstream Git blob. The same check reads the official plugin and package repositories at their registered revisions and compares the downloadable SQL Essentials manifest and all theme previews. It never fetches community code. This is the only registry check that requires network access. Run `npm run lint`, `npm test` and `npm run build` before submitting both files together.

## Release updates

The production workflow checks the latest stable release and the validated source registry on pushes to main, on demand and every four hours. Scheduled runs skip unchanged content. Only the deployment step receives Pages credentials. An incomplete release, missing driver, digest mismatch, failed registry check or failing site test stops publication.

To reproduce a build locally, run `node scripts/sync-release.mjs --latest`, `node scripts/check-registry.mjs --latest` and `npm run verify` with GitHub CLI authenticated. The committed snapshots remain available for offline development. A scheduled deployment updates the generated site without committing to the repository.
