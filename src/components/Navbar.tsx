import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowRight,
  ChevronDown,
  Cpu,
  Database,
  FileCheck2,
  HelpCircle,
  History,
  KeyRound,
  Layers,
  Lock,
  Menu,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { SiteRoute } from '../routes';
import type { LiveGitHubRelease } from '../utils/githubReleases';
import {
  RELEASE_VERSION,
  SHA256SUMS_URL,
  GITHUB_REPO_URL,
  GITHUB_RELEASE_URL,
  type DetectedEnvironment,
} from '../utils/osDetect';
import type { SiteThemeId } from '../utils/themes';
import { KoshSimpleMark } from './KoshBrand';
import { ThemeSwitcher } from './ThemeSwitcher';

interface NavbarProps {
  currentRoute: SiteRoute;
  env: DetectedEnvironment;
  liveRelease?: LiveGitHubRelease;
  themeId: SiteThemeId;
  resolvedScheme: 'dark' | 'light';
  onChangeTheme: (next: SiteThemeId) => void;
  onNavigateRoute: (route: SiteRoute, sectionId?: string) => void;
}

type MegaMenuId = 'systems' | 'resources';

interface MegaItem {
  title: string;
  description: string;
  route?: SiteRoute;
  sectionId?: string;
  href: string;
  icon: typeof Cpu;
  accent?: string;
}

export { GITHUB_REPO_URL, GITHUB_RELEASE_URL };

export function Navbar({
  currentRoute,
  env,
  liveRelease,
  themeId,
  resolvedScheme,
  onChangeTheme,
  onNavigateRoute,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<MegaMenuId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimerRef = useRef<number>(0);
  const navRootRef = useRef<HTMLDivElement>(null);

  const activeVersion = liveRelease?.version ?? RELEASE_VERSION;
  const activeSumsUrl = liveRelease?.checksumsUrl ?? SHA256SUMS_URL;

  const megaMenus: Record<
    MegaMenuId,
    {
      col1Heading: string;
      col1Items: MegaItem[];
      col2Heading: string;
      col2Items: MegaItem[];
      spotlightEyebrow: string;
      spotlightTitle: string;
      spotlightActionLabel: string;
      spotlightRoute: SiteRoute;
    }
  > = {
    systems: {
      col1Heading: 'Database Workbench',
      col1Items: [
        {
          title: 'Databases & storage',
          description:
            'PostgreSQL, MySQL, MariaDB, SQLite, libSQL, DuckDB, MongoDB, Redis, Valkey, ClickHouse, SQL Server & Amazon S3.',
          route: '/engines',
          href: '/engines',
          icon: Database,
          accent: 'text-[var(--accent)]',
        },
        {
          title: 'Encrypted Vault & Customize',
          description:
            'SHA-256-CTR + HMAC-SHA256 credential vault, DataGrid type colors, and clean UI controls.',
          route: '/docs',
          sectionId: 'vault',
          href: '/docs#vault',
          icon: Lock,
          accent: 'text-[var(--success)]',
        },
        {
          title: 'Interactive Stage Pipeline',
          description:
            'Walk through how wire decoders, row virtualization, GPUI shaders, and security fit together.',
          route: '/',
          sectionId: 'pipeline',
          href: '/#pipeline',
          icon: Layers,
          accent: 'text-[var(--ink-strong)]',
        },
      ],
      col2Heading: 'Engine Architecture',
      col2Items: [
        {
          title: 'Native Rust + GPUI Core',
          description:
            'Hardware-rendered UI across Metal 3, Vulkan 1.3, and DirectX 12 with zero Electron.',
          route: '/',
          sectionId: 'architecture',
          href: '/#architecture',
          icon: Cpu,
          accent: 'text-[var(--accent)]',
        },
        {
          title: 'Runtime Comparison',
          description:
            'Compare Rust/GPUI native footprint against Electron and JVM database clients.',
          route: '/',
          sectionId: 'benchmarks',
          href: '/#benchmarks',
          icon: Cpu,
          accent: 'text-[var(--success)]',
        },
      ],
      spotlightEyebrow: 'Multi-Engine Rust IDE',
      spotlightTitle:
        'Explore relational SQL, analytical warehouses, document stores, and Redis/Valkey keyspaces in one native desktop workspace.',
      spotlightActionLabel: 'Browse connections',
      spotlightRoute: '/engines',
    },
    resources: {
      col1Heading: 'Documentation & Releases',
      col1Items: [
        {
          title: 'Keyboard Shortcuts & Docs',
          description:
            'Command palette modes, dock navigation, credential vault, and Rhai extension scripting.',
          route: '/docs',
          href: '/docs',
          icon: KeyRound,
          accent: 'text-[var(--accent)]',
        },
        {
          title: 'Release Notes & History',
          description: `Full changelogs and downloadable asset history (latest v${activeVersion}).`,
          route: '/releases',
          href: '/releases',
          icon: History,
          accent: 'text-[var(--success)]',
        },
        {
          title: 'Technical FAQ',
          description:
            'Answers on supported drivers, DDL synthesis, themes, and binary verification.',
          route: '/',
          sectionId: 'faq',
          href: '/#faq',
          icon: HelpCircle,
          accent: 'text-[var(--ink-strong)]',
        },
      ],
      col2Heading: 'Verification & Builds',
      col2Items: [
        {
          title: 'All Platform Installers',
          description: `Native packages for macOS Universal, Linux, and Windows (v${activeVersion}).`,
          route: '/download',
          href: '/download',
          icon: ArrowDownToLine,
          accent: 'text-[var(--accent)]',
        },
        {
          title: 'SHA256SUMS.txt',
          description:
            'Verify official release SHA-256 checksums against downloaded installers.',
          href: activeSumsUrl,
          icon: FileCheck2,
          accent: 'text-[var(--success)]',
        },
      ],
      spotlightEyebrow: `Release v${activeVersion}`,
      spotlightTitle:
        'Prebuilt installers for macOS Apple Silicon & Intel, Linux, and Windows.',
      spotlightActionLabel: 'Go to downloads',
      spotlightRoute: '/download',
    },
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (navRootRef.current && !navRootRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
      window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  const scheduleClose = () => {
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setOpenMenu(null), 150);
  };

  const cancelClose = () => {
    window.clearTimeout(closeTimerRef.current);
  };

  const go = (route: SiteRoute, sectionId?: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    onNavigateRoute(route, sectionId);
  };

  const activeMega = openMenu ? megaMenus[openMenu] : null;

  const navLinks: { route: SiteRoute; label: string }[] = [
    { route: '/marketplace', label: 'Marketplace' },
    { route: '/engines', label: 'Engines' },
    { route: '/releases', label: 'Releases' },
    { route: '/docs', label: 'Docs' },
  ];

  return (
    <div ref={navRootRef} onMouseLeave={scheduleClose} onMouseEnter={cancelClose}>
      <header
        id="site-nav"
        className={`fixed top-0 inset-x-0 z-50 h-[52px] border-b transition-colors duration-150 bg-[var(--nav-bg)] backdrop-blur-md ${
          scrolled || openMenu ? 'border-[var(--hairline-strong)]' : 'border-[var(--hairline)]'
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1280px] items-stretch justify-between gap-4 lg:gap-8 border-x border-[var(--hairline)]">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              go('/', 'top');
            }}
            className="flex items-center gap-2.5 border-r border-[var(--hairline)] px-5 lg:px-6 font-mono text-sm font-bold tracking-[0.16em] uppercase text-[var(--ink-strong)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-elevated)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
          >
            <KoshSimpleMark className="h-[18px] w-[18px] shrink-0" />
            <span>KOSH</span>
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-stretch gap-1 lg:gap-2 font-mono text-xs text-[var(--ink-muted)]"
          >
            <button
              type="button"
              aria-expanded={openMenu === 'systems'}
              aria-controls="mega-systems"
              onMouseEnter={() => {
                cancelClose();
                setOpenMenu('systems');
              }}
              onClick={() => setOpenMenu(openMenu === 'systems' ? null : 'systems')}
              className={`group flex h-full items-center px-2.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
                openMenu === 'systems'
                  ? 'text-[var(--ink-strong)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
              }`}
            >
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 transition-colors ${
                  openMenu === 'systems'
                    ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] font-semibold'
                    : 'group-hover:bg-[var(--cta-bg)] group-hover:text-[var(--cta-ink)]'
                }`}
              >
                <span>Platform</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-3 w-3 transition-transform duration-150 ${
                    openMenu === 'systems' ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>

            {navLinks.map((item) => {
              const active = currentRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={item.route}
                  aria-current={active ? 'page' : undefined}
                  onMouseEnter={() => {
                    cancelClose();
                    setOpenMenu(null);
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    go(item.route);
                  }}
                  className="group flex h-full items-center px-2.5 hover:text-[var(--ink-strong)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
                >
                  <span
                    className={`px-2.5 py-1 transition-colors ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--ink-strong)] font-semibold'
                        : 'group-hover:bg-[var(--cta-bg)] group-hover:text-[var(--cta-ink)]'
                    }`}
                  >
                    {item.label}
                  </span>
                </a>
              );
            })}

            <button
              type="button"
              aria-expanded={openMenu === 'resources'}
              aria-controls="mega-resources"
              onMouseEnter={() => {
                cancelClose();
                setOpenMenu('resources');
              }}
              onClick={() => setOpenMenu(openMenu === 'resources' ? null : 'resources')}
              className={`group flex h-full items-center px-2.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
                openMenu === 'resources'
                  ? 'text-[var(--ink-strong)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
              }`}
            >
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 transition-colors ${
                  openMenu === 'resources'
                    ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] font-semibold'
                    : 'group-hover:bg-[var(--cta-bg)] group-hover:text-[var(--cta-ink)]'
                }`}
              >
                <span>Resources</span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-3 w-3 transition-transform duration-150 ${
                    openMenu === 'resources' ? 'rotate-180' : ''
                  }`}
                />
              </span>
            </button>
          </nav>

          <div className="flex items-stretch shrink-0">
            <div className="hidden md:flex items-stretch">
              <ThemeSwitcher
                themeId={themeId}
                resolvedScheme={resolvedScheme}
                onChangeTheme={onChangeTheme}
              />
            </div>

            <a
              href="/download"
              aria-current={currentRoute === '/download' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                go('/download');
              }}
              className="hidden md:inline-flex items-center gap-2 border-l border-[var(--hairline)] bg-[var(--cta-bg)] px-5 lg:px-6 font-mono text-xs font-semibold text-[var(--cta-ink)] transition-colors duration-150 hover:bg-[var(--cta-hover)] active:scale-[0.99] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
            >
              <ArrowDownToLine className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              <span>Download</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex md:hidden h-full w-13 items-center justify-center border-l border-[var(--hairline)] bg-[var(--canvas)] text-[var(--ink-strong)] transition-colors duration-150 hover:bg-[var(--cta-bg)] hover:text-[var(--cta-ink)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {openMenu && activeMega && (
            <motion.div
              id={`mega-${openMenu}`}
              role="region"
              aria-label={`${openMenu} menu`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={cancelClose}
              className="hidden md:block border-b border-[var(--hairline)] bg-[var(--nav-bg)] backdrop-blur-md shadow-[0_24px_48px_rgba(0,0,0,0.35)]"
            >
              <div className="mx-auto max-w-[1280px] border-x border-[var(--hairline)]">
                <div className="grid grid-cols-12 gap-px bg-[var(--hairline)]">
                  <div className="col-span-4 bg-[var(--canvas)] p-7">
                    <p className="hud-label text-[var(--ink-faint)] mb-4">
                      {activeMega.col1Heading}
                    </p>
                    <ul className="space-y-2">
                      {activeMega.col1Items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <li key={item.title}>
                            <a
                              href={item.href}
                              onClick={(e) => {
                                if (item.route) {
                                  e.preventDefault();
                                  go(item.route, item.sectionId);
                                } else {
                                  setOpenMenu(null);
                                }
                              }}
                              className="group flex items-start gap-3 border border-transparent p-3 transition-colors hover:border-[var(--hairline)] hover:bg-[var(--surface)]"
                            >
                              <Icon
                                className={`mt-0.5 h-4 w-4 shrink-0 ${item.accent || 'text-[var(--ink-strong)]'}`}
                                aria-hidden="true"
                              />
                              <div>
                                <div className="font-mono text-xs font-semibold text-[var(--ink-strong)] group-hover:text-[var(--accent)] transition-colors">
                                  {item.title}
                                </div>
                                <div className="mt-1 text-xs text-[var(--ink-muted)] leading-relaxed">
                                  {item.description}
                                </div>
                              </div>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="col-span-4 bg-[var(--canvas)] p-7">
                    <p className="hud-label text-[var(--ink-faint)] mb-4">
                      {activeMega.col2Heading}
                    </p>
                    <ul className="space-y-2">
                      {activeMega.col2Items.map((item) => {
                        const Icon = item.icon;
                        return (
                          <li key={item.title}>
                            <a
                              href={item.href}
                              target={!item.route ? '_blank' : undefined}
                              rel={!item.route ? 'noopener noreferrer' : undefined}
                              onClick={(e) => {
                                if (item.route) {
                                  e.preventDefault();
                                  go(item.route, item.sectionId);
                                } else {
                                  setOpenMenu(null);
                                }
                              }}
                              className="group flex items-start gap-3 border border-transparent p-3 transition-colors hover:border-[var(--hairline)] hover:bg-[var(--surface)]"
                            >
                              <Icon
                                className={`mt-0.5 h-4 w-4 shrink-0 ${item.accent || 'text-[var(--ink-strong)]'}`}
                                aria-hidden="true"
                              />
                              <div>
                                <div className="font-mono text-xs font-semibold text-[var(--ink-strong)] group-hover:text-[var(--accent)] transition-colors">
                                  {item.title}
                                </div>
                                <div className="mt-1 text-xs text-[var(--ink-muted)] leading-relaxed">
                                  {item.description}
                                </div>
                              </div>
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="col-span-4 flex flex-col justify-between bg-[var(--surface)] p-7">
                    <div>
                      <p className="hud-label text-[var(--accent)]">
                        {activeMega.spotlightEyebrow}
                      </p>
                      <p className="mt-3 font-display text-lg font-medium leading-snug tracking-tight text-[var(--ink-strong)]">
                        {activeMega.spotlightTitle}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[var(--hairline)] pt-4">
                      <span className="font-mono text-[11px] text-[var(--ink-faint)]">
                        {env.osLabel} · {env.archLabel}
                      </span>
                      <a
                        href={activeMega.spotlightRoute}
                        onClick={(e) => {
                          e.preventDefault();
                          go(activeMega.spotlightRoute);
                        }}
                        className="inline-flex items-center gap-1.5 bg-[var(--cta-bg)] px-4 py-2 font-mono text-[11px] font-semibold text-[var(--cta-ink)] hover:bg-[var(--cta-hover)] transition-colors cursor-pointer"
                      >
                        <span>{activeMega.spotlightActionLabel}</span>
                        <ArrowRight className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-40 md:hidden bg-[var(--canvas)]/92 backdrop-blur-md pt-[52px]"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 460, damping: 36 }}
              className="mx-3 mt-3 max-h-[calc(100svh-76px)] overflow-y-auto border border-[var(--hairline)] bg-[var(--surface)] p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="space-y-5">
                <div>
                  <p className="hud-label text-[var(--ink-faint)] mb-2">Theme</p>
                  <ThemeSwitcher
                    themeId={themeId}
                    resolvedScheme={resolvedScheme}
                    onChangeTheme={onChangeTheme}
                    compact
                  />
                </div>

                <div>
                  <p className="hud-label text-[var(--ink-faint)] mb-2">Pages</p>
                  <nav aria-label="Pages navigation" className="divide-y divide-[var(--hairline)]">
                    {[
                      { route: '/' as SiteRoute, label: 'Overview' },
                      { route: '/marketplace' as SiteRoute, label: 'Marketplace' },
                      { route: '/engines' as SiteRoute, label: 'Databases & storage' },
                      { route: '/releases' as SiteRoute, label: `Release Notes (v${activeVersion})` },
                      { route: '/docs' as SiteRoute, label: 'Docs, Shortcuts & Vault' },
                      { route: '/download' as SiteRoute, label: 'All Platform Installers' },
                    ].map((item) => (
                      <a
                        key={item.route}
                        href={item.route}
                        onClick={(e) => {
                          e.preventDefault();
                          go(item.route);
                        }}
                        className="flex min-h-[44px] w-full items-center justify-between py-2.5 text-left font-mono text-sm text-[var(--ink-strong)]"
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-faint)]" aria-hidden="true" />
                      </a>
                    ))}
                  </nav>
                </div>
              </div>

              <div className="mt-5 border-t border-[var(--hairline)] pt-4">
                <a
                  href="/download"
                  onClick={(e) => {
                    e.preventDefault();
                    go('/download');
                  }}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[var(--cta-bg)] px-4 py-3 font-mono text-xs font-semibold text-[var(--cta-ink)] active:scale-[0.98] transition-transform"
                >
                  <ArrowDownToLine className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>
                    Download for {env.osLabel} ({env.archLabel})
                  </span>
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
