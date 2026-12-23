import { lazy, startTransition, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type Lenis from 'lenis';
import {
  getRouteSeoMeta,
  normalizeRoute,
  type SiteRoute,
} from './routes';
import {
  detectEnvironmentFromHints,
  formatDetectedEnvironment,
  type DetectedEnvironment,
} from './utils/osDetect';
import { useGitHubReleases } from './utils/githubReleases';
import { useSiteTheme } from './utils/themes';
import { prefersReducedMotion } from './utils/webglDetect';
import { Navbar } from './components/Navbar';
import { SiteFooter } from './components/SiteFooter';
import type { EngineId } from './utils/databaseEngines';

const HomePage = lazy(() => import('./pages/HomePage').then(m => ({ default: m.HomePage })));
const MarketplacePage = lazy(() => import('./pages/MarketplacePage').then(m => ({ default: m.MarketplacePage })));
const EnginesPage = lazy(() => import('./pages/EnginesPage').then(m => ({ default: m.EnginesPage })));
const DownloadPage = lazy(() => import('./pages/DownloadPage').then(m => ({ default: m.DownloadPage })));
const ReleasesPage = lazy(() => import('./pages/ReleasesPage').then(m => ({ default: m.ReleasesPage })));
const DocsPage = lazy(() => import('./pages/DocsPage').then(m => ({ default: m.DocsPage })));

const SSR_DEFAULT_ENV: DetectedEnvironment = formatDetectedEnvironment('macos', 'arm64', false);

interface NavigatorWithUAData extends Navigator {
  userAgentData?: {
    platform?: string;
    getHighEntropyValues?: (hints: string[]) => Promise<{
      architecture?: string;
      platform?: string;
    }>;
  };
}

// Run inside Suspense so the destination exists after a lazy page replaces its fallback.
function RouteScroll({ onReady }: { onReady: () => void }) {
  useEffect(onReady, [onReady]);
  return null;
}

interface AppProps {
  initialRoute?: SiteRoute;
}

export default function App({ initialRoute }: AppProps) {
  const [route, setRoute] = useState<SiteRoute>(() => {
    if (initialRoute) return initialRoute;
    if (typeof window !== 'undefined') return normalizeRoute(window.location.pathname);
    return '/';
  });
  const [env, setEnv] = useState<DetectedEnvironment>(SSR_DEFAULT_ENV);
  const [selectedEngineId, setSelectedEngineId] = useState<EngineId>('postgresql');
  const { themeId, resolvedScheme, setThemeId } = useSiteTheme();
  const { releases, latest, loading: releasesLoading, isLive } = useGitHubReleases();
  const lenisRef = useRef<Lenis | null>(null);
  const pendingSection = useRef<string | null>(
    typeof window === 'undefined' ? null : window.location.hash.slice(1) || null,
  );

  useEffect(() => {
    const nav = window.navigator as NavigatorWithUAData;
    const baseDetected = detectEnvironmentFromHints({
      userAgent: nav.userAgent,
      platform: nav.platform,
      uaDataPlatform: nav.userAgentData?.platform,
    });
    setEnv(baseDetected);

    if (nav.userAgentData?.getHighEntropyValues) {
      nav.userAgentData
        .getHighEntropyValues(['architecture', 'platform'])
        .then((values) => {
          setEnv(
            detectEnvironmentFromHints({
              userAgent: nav.userAgent,
              platform: nav.platform,
              uaDataPlatform: values.platform || nav.userAgentData?.platform,
              uaDataArchitecture: values.architecture,
            }),
          );
        })
        .catch(() => {
          // Retain base detection
        });
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      pendingSection.current = window.location.hash.slice(1) || null;
      startTransition(() => setRoute(normalizeRoute(window.location.pathname)));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const meta = getRouteSeoMeta(route);
    document.title = meta.title;
    const descEl = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (descEl) descEl.content = meta.description;
    const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.href = meta.canonical;
  }, [route]);

  const scrollToElement = useCallback((sectionId?: string) => {
    if (typeof window === 'undefined') return;
    if (!sectionId || sectionId === 'top') {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      return;
    }

    const attempt = () => {
      const el = document.getElementById(sectionId);
      if (!el) return;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { offset: -56 });
      } else {
        el.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'start' });
      }
    };
    window.requestAnimationFrame(attempt);
  }, []);

  const scrollToPendingSection = useCallback(() => {
    if (pendingSection.current === null) return;
    scrollToElement(pendingSection.current);
    pendingSection.current = null;
  }, [scrollToElement]);

  const handleNavigateRoute = useCallback(
    (nextRoute: SiteRoute, sectionId?: string) => {
      if (typeof window === 'undefined') return;
      const targetUrl =
        sectionId && sectionId !== 'top' ? `${nextRoute}#${sectionId}` : nextRoute;
      if (normalizeRoute(window.location.pathname) !== nextRoute || window.location.hash !== (sectionId ? `#${sectionId}` : '')) {
        window.history.pushState({}, '', targetUrl);
      }
      startTransition(() => setRoute(nextRoute));
      if (nextRoute === route) {
        pendingSection.current = null;
        scrollToElement(sectionId);
      } else {
        pendingSection.current = sectionId || 'top';
      }
    },
    [route, scrollToElement],
  );

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] transition-colors duration-200">
      <Navbar
        currentRoute={route}
        env={env}
        liveRelease={latest}
        themeId={themeId}
        resolvedScheme={resolvedScheme}
        onChangeTheme={setThemeId}
        onNavigateRoute={handleNavigateRoute}
      />

      <main id="main">
        <Suspense fallback={<p role="status" className="px-6 py-20">Loading page…</p>}>
          {route === '/' && (
            <HomePage
              env={env}
              liveRelease={latest}
              selectedEngineId={selectedEngineId}
              onSelectEngineId={setSelectedEngineId}
              onNavigateRoute={handleNavigateRoute}
              scrollToElement={scrollToElement}
              lenisRef={lenisRef}
            />
          )}

          {(route === '/marketplace' || route === '/drivers' || route === '/extensions') && (
            <MarketplacePage key={route} route={route} />
          )}

          {route === '/engines' && (
            <EnginesPage
              selectedEngineId={selectedEngineId}
              onSelectEngineId={setSelectedEngineId}
              onDownload={() => handleNavigateRoute('/download')}
            />
          )}

          {route === '/download' && (
            <DownloadPage
              env={env}
              latestRelease={latest}
              isLive={isLive}
              onNavigateReleases={() => handleNavigateRoute('/releases')}
            />
          )}

          {route === '/releases' && (
            <ReleasesPage
              releases={releases}
              loading={releasesLoading}
              isLive={isLive}
              onNavigateDownload={() => handleNavigateRoute('/download')}
            />
          )}

          {route === '/docs' && (
            <DocsPage onJumpToDownload={() => handleNavigateRoute('/download')} />
          )}
          <RouteScroll key={'scroll-' + route} onReady={scrollToPendingSection} />
        </Suspense>
      </main>

      <SiteFooter liveRelease={latest} onNavigateRoute={handleNavigateRoute} />
    </div>
  );
}
