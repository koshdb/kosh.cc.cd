import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowRight,
  Box,
  ChevronDown,
  Cpu,
  Database,
  FileCheck2,
  HelpCircle,
  Layers,
  Lock,
  Menu,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  RELEASE_VERSION,
  SHA256SUMS_URL,
  GITHUB_REPO_URL,
  GITHUB_RELEASE_URL,
  type DetectedEnvironment,
} from '../utils/osDetect';
import type { SiteThemeId } from '../utils/themes';
import { ThemeSwitcher } from './ThemeSwitcher';

interface NavbarProps {
  env: DetectedEnvironment;
  themeId: SiteThemeId;
  resolvedScheme: 'dark' | 'light';
  onChangeTheme: (next: SiteThemeId) => void;
  onNavigate: (sectionId: string) => void;
}

type MegaMenuId = 'systems' | 'resources';

interface MegaItem {
  title: string;
  description: string;
  sectionId?: string;
  href: string;
  icon: typeof Cpu;
  accent?: string;
}

const MEGA_MENUS: Record<
  MegaMenuId,
  {
    col1Heading: string;
    col1Items: MegaItem[];
    col2Heading: string;
    col2Items: MegaItem[];
    spotlightEyebrow: string;
    spotlightTitle: string;
    spotlightActionLabel: string;
    spotlightTarget: string;
  }
> = {
  systems: {
    col1Heading: 'Database Workbench',
    col1Items: [
      {
        title: '11 Built-In DB Drivers',
        description:
          'PostgreSQL, MySQL, MariaDB, SQLite, libSQL, DuckDB, MongoDB, Redis, Valkey, ClickHouse & SQL Server.',
        sectionId: 'engines',
        href: '#engines',
        icon: Database,
        accent: 'text-[var(--accent)]',
      },
      {
        title: 'Customize Studio & Controls',
        description:
          '19 display themes, DataGrid type colors & alignment, column type toggle, and read-only locks.',
        sectionId: 'security',
        href: '#security',
        icon: Lock,
        accent: 'text-[var(--success)]',
      },
      {
        title: 'Interactive Stage Pipeline',
        description:
          'Walk through how wire decoders, row virtualization, GPUI shaders, and security fit together.',
        sectionId: 'pipeline',
        href: '#pipeline',
        icon: Layers,
        accent: 'text-[var(--ink-strong)]',
      },
    ],
    col2Heading: 'Engine Architecture',
    col2Items: [
      {
        title: 'Native Rust + GPUI Core',
        description: 'Hardware-rendered UI across Metal 3, Vulkan 1.3, and DirectX 12 with zero Electron.',
        sectionId: 'architecture',
        href: '#architecture',
        icon: Cpu,
        accent: 'text-[var(--accent)]',
      },
      {
        title: 'Runtime Comparison',
        description: 'Compare Rust/GPUI native footprint against Electron and JVM database clients.',
        sectionId: 'benchmarks',
        href: '#benchmarks',
        icon: Cpu,
        accent: 'text-[var(--success)]',
      },
    ],
    spotlightEyebrow: 'Multi-Engine Rust IDE',
    spotlightTitle:
      'Explore relational SQL, analytical warehouses, document stores, and Redis/Valkey keyspaces in one native desktop workspace.',
    spotlightActionLabel: 'Browse 11 engines',
    spotlightTarget: 'engines',
  },
  resources: {
    col1Heading: 'Open Source',
    col1Items: [
      {
        title: 'Workspace Crates & Rhai',
        description:
          'Inspect kosh-core, kosh-drivers, kosh-extensions, kosh-ui, and kosh-app.',
        sectionId: 'crates',
        href: '#crates',
        icon: Box,
        accent: 'text-[var(--accent)]',
      },
      {
        title: 'Local Ownership Charter',
        description: 'Apache-2.0 open source with offline-first execution and zero telemetry.',
        sectionId: 'ownership',
        href: '#ownership',
        icon: ShieldCheck,
        accent: 'text-[var(--success)]',
      },
      {
        title: 'Technical FAQ',
        description: 'Answers on supported drivers, DDL synthesis, themes, and binary verification.',
        sectionId: 'faq',
        href: '#faq',
        icon: HelpCircle,
        accent: 'text-[var(--ink-strong)]',
      },
    ],
    col2Heading: 'Verification & Builds',
    col2Items: [
      {
        title: 'All Platform Installers',
        description: `Native packages for macOS Universal, Linux, and Windows (v${RELEASE_VERSION}).`,
        sectionId: 'download',
        href: '#download',
        icon: ArrowDownToLine,
        accent: 'text-[var(--accent)]',
      },
      {
        title: 'SHA256SUMS.txt',
        description: 'Verify official release SHA-256 checksums against downloaded installers.',
        href: SHA256SUMS_URL,
        icon: FileCheck2,
        accent: 'text-[var(--success)]',
      },
    ],
    spotlightEyebrow: `Beta v${RELEASE_VERSION}`,
    spotlightTitle: 'Prebuilt installers for macOS Apple Silicon & Intel, Linux, and Windows.',
    spotlightActionLabel: 'Go to downloads',
    spotlightTarget: 'download',
  },
};

export { GITHUB_REPO_URL, GITHUB_RELEASE_URL };

const NAV_CELLS: (
  | { kind: 'mega'; id: MegaMenuId; label: string }
  | { kind: 'link'; id: string; label: string }
)[] = [
  { kind: 'mega', id: 'systems', label: 'Systems' },
  { kind: 'link', id: 'engines', label: 'Engines' },
  { kind: 'link', id: 'security', label: 'Customize' },
  { kind: 'link', id: 'pipeline', label: 'Pipeline' },
  { kind: 'mega', id: 'resources', label: 'Resources' },
];

export function Navbar({
  env,
  themeId,
  resolvedScheme,
  onChangeTheme,
  onNavigate,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<MegaMenuId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimerRef = useRef<number>(0);
  const navRootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
    };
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
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 150);
  };

  const cancelClose = () => {
    window.clearTimeout(closeTimerRef.current);
  };

  const handleNavigate = (sectionId?: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    if (sectionId) {
      onNavigate(sectionId);
    }
  };

  const activeMega = openMenu ? MEGA_MENUS[openMenu] : null;

  return (
    <div ref={navRootRef} onMouseLeave={scheduleClose} onMouseEnter={cancelClose}>
      <header
        id="site-nav"
        className={`fixed top-0 inset-x-0 z-50 h-[52px] border-b transition-colors duration-150 bg-[var(--nav-bg)] backdrop-blur-md ${
          scrolled || openMenu ? 'border-[var(--hairline-strong)]' : 'border-[var(--hairline)]'
        }`}
      >
        <div className="mx-auto flex h-full max-w-[1280px] items-stretch justify-between gap-4 lg:gap-8 border-x border-[var(--hairline)]">
          {/* Brand emblem */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate('top');
            }}
            className="flex items-center gap-2.5 border-r border-[var(--hairline)] px-5 lg:px-6 font-mono text-sm font-bold tracking-[0.16em] uppercase text-[var(--ink-strong)] whitespace-nowrap shrink-0 hover:bg-[var(--surface-elevated)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="1" y="1" width="22" height="22" stroke="currentColor" strokeWidth="1.75" />
              <path
                d="M7 6V18M17 6L9 12L17 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x="19" y="19" width="4" height="4" fill="var(--accent)" />
            </svg>
            <span>KOSH</span>
          </a>

          {/* Navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-stretch gap-2 lg:gap-3 font-mono text-xs text-[var(--ink-muted)]"
          >
            {NAV_CELLS.map((cell) => {
              if (cell.kind === 'mega') {
                const isOpen = openMenu === cell.id;
                return (
                  <button
                    key={cell.id}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`mega-${cell.id}`}
                    onMouseEnter={() => {
                      cancelClose();
                      setOpenMenu(cell.id);
                    }}
                    onClick={() => setOpenMenu(isOpen ? null : cell.id)}
                    className={`group flex h-full items-center px-2.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
                      isOpen
                        ? 'text-[var(--ink-strong)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-strong)]'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 transition-colors ${
                        isOpen
                          ? 'bg-[var(--cta-bg)] text-[var(--cta-ink)] font-semibold'
                          : 'group-hover:bg-[var(--cta-bg)] group-hover:text-[var(--cta-ink)]'
                      }`}
                    >
                      <span>{cell.label}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`h-3 w-3 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </button>
                );
              }

              return (
                <a
                  key={cell.id}
                  href={`#${cell.id}`}
                  onMouseEnter={() => {
                    cancelClose();
                    setOpenMenu(null);
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate(cell.id);
                  }}
                  className="group flex h-full items-center px-2.5 hover:text-[var(--ink-strong)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]"
                >
                  <span className="px-2.5 py-1 transition-colors group-hover:bg-[var(--cta-bg)] group-hover:text-[var(--cta-ink)]">
                    {cell.label}
                  </span>
                </a>
              );
            })}
          </nav>

          {/* Theme Switcher + Primary Download CTA + Mobile Drawer Trigger */}
          <div className="flex items-stretch shrink-0">
            <div className="hidden md:flex items-stretch">
              <ThemeSwitcher
                themeId={themeId}
                resolvedScheme={resolvedScheme}
                onChangeTheme={onChangeTheme}
              />
            </div>

            <a
              href="#download"
              onClick={(e) => {
                e.preventDefault();
                handleNavigate('download');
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

        {/* Desktop Mega Menu */}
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
                                if (item.sectionId) {
                                  e.preventDefault();
                                  handleNavigate(item.sectionId);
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
                              onClick={(e) => {
                                if (item.sectionId) {
                                  e.preventDefault();
                                  handleNavigate(item.sectionId);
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
                      <button
                        type="button"
                        onClick={() => handleNavigate(activeMega.spotlightTarget)}
                        className="inline-flex items-center gap-1.5 bg-[var(--cta-bg)] px-4 py-2 font-mono text-[11px] font-semibold text-[var(--cta-ink)] hover:bg-[var(--cta-hover)] transition-colors cursor-pointer"
                      >
                        <span>{activeMega.spotlightActionLabel}</span>
                        <ArrowRight className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Navigation Drawer */}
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
                  <p className="hud-label text-[var(--ink-faint)] mb-2">Display Theme</p>
                  <ThemeSwitcher
                    themeId={themeId}
                    resolvedScheme={resolvedScheme}
                    onChangeTheme={onChangeTheme}
                    compact
                  />
                </div>

                <div>
                  <p className="hud-label text-[var(--ink-faint)] mb-2">Workbench</p>
                  <nav aria-label="Systems navigation" className="divide-y divide-[var(--hairline)]">
                    {[
                      { id: 'engines', label: '11 Supported DB Engines' },
                      { id: 'security', label: 'Customize Studio & Safety' },
                      { id: 'architecture', label: 'Native GPUI Architecture' },
                      { id: 'pipeline', label: 'Interactive Pipeline' },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleNavigate(item.id)}
                        className="flex min-h-[44px] w-full items-center justify-between py-2.5 text-left font-mono text-sm text-[var(--ink-strong)] active:text-[var(--accent)]"
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-faint)]" aria-hidden="true" />
                      </button>
                    ))}
                  </nav>
                </div>

                <div className="border-t border-[var(--hairline)] pt-4">
                  <p className="hud-label text-[var(--ink-faint)] mb-2">Resources</p>
                  <nav aria-label="Resources navigation" className="divide-y divide-[var(--hairline)]">
                    {[
                      { id: 'crates', label: 'Workspace Crates & Rhai' },
                      { id: 'ownership', label: 'Local Ownership' },
                      { id: 'benchmarks', label: 'Architecture Comparison' },
                      { id: 'faq', label: 'Technical FAQ' },
                    ].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleNavigate(item.id)}
                        className="flex min-h-[44px] w-full items-center justify-between py-2.5 text-left font-mono text-sm text-[var(--ink-strong)] active:text-[var(--accent)]"
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-faint)]" aria-hidden="true" />
                      </button>
                    ))}
                  </nav>
                </div>
              </div>

              <div className="mt-5 border-t border-[var(--hairline)] pt-4">
                <a
                  href="#download"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigate('download');
                  }}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-none bg-[var(--cta-bg)] px-4 py-3 font-mono text-xs font-semibold text-[var(--cta-ink)] active:scale-[0.98] transition-transform"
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
