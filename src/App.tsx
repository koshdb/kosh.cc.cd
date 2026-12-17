import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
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
import { IntroConductor } from './components/IntroConductor';
import { RevealManager } from './components/RevealManager';
import { ScrollRuler } from './components/ruler/ScrollRuler';
import { HeroSection } from './components/HeroSection';
import { DatabasesSection } from './components/DatabasesSection';
import { CustomizationSecuritySection } from './components/CustomizationSecuritySection';
import { ArchitectureBento } from './components/ArchitectureBento';
import { PinnedPipelineSection } from './components/PinnedPipelineSection';
import { EcosystemSection } from './components/EcosystemSection';
import { OwnershipSection } from './components/OwnershipSection';
import { BenchmarksSection } from './components/BenchmarksSection';
import { FaqSection } from './components/FaqSection';
import { DownloadSection } from './components/DownloadSection';
import { SiteFooter } from './components/SiteFooter';
import { MarketplacePage } from './pages/MarketplacePage';
import { EnginesPage } from './pages/EnginesPage';
import { DownloadPage } from './pages/DownloadPage';
import { ReleasesPage } from './pages/ReleasesPage';
import { DocsPage } from './pages/DocsPage';
import type { EngineId } from './utils/databaseEngines';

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
      setRoute(normalizeRoute(window.location.pathname));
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

  useEffect(() => {
    if (typeof window === 'undefined' || prefersReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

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
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    window.requestAnimationFrame(attempt);
  }, []);

  const handleNavigateRoute = useCallback(
    (nextRoute: SiteRoute, sectionId?: string) => {
      if (typeof window === 'undefined') return;
      const targetUrl =
        sectionId && sectionId !== 'top' ? `${nextRoute}#${sectionId}` : nextRoute;
      if (normalizeRoute(window.location.pathname) !== nextRoute || window.location.hash !== (sectionId ? `#${sectionId}` : '')) {
        window.history.pushState({}, '', targetUrl);
      }
      setRoute(nextRoute);
      scrollToElement(sectionId);
    },
    [scrollToElement],
  );

  const handleNavigateSection = useCallback(
    (sectionId: string) => {
      scrollToElement(sectionId);
    },
    [scrollToElement],
  );

  const handleScrubPercent = useCallback((pct: number) => {
    if (typeof window === 'undefined') return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const targetY = pct * maxScroll;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { lerp: 0.22 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'auto' });
    }
  }, []);

  const jumpToDownload = useCallback(() => {
    if (route === '/') {
      scrollToElement('download');
    } else {
      handleNavigateRoute('/download');
    }
  }, [route, scrollToElement, handleNavigateRoute]);

  const handleSelectEngineFromHero = useCallback(
    (engineId: EngineId) => {
      setSelectedEngineId(engineId);
      scrollToElement('engines');
    },
    [scrollToElement],
  );

  return (
    <div className="min-h-screen bg-[var(--canvas)] text-[var(--ink)] transition-colors duration-200">
      <IntroConductor />
      <RevealManager />
      <Navbar
        currentRoute={route}
        env={env}
        liveRelease={latest}
        themeId={themeId}
        resolvedScheme={resolvedScheme}
        onChangeTheme={setThemeId}
        onNavigateRoute={handleNavigateRoute}
      />
      {route === '/' && (
        <ScrollRuler
          onJumpToSection={handleNavigateSection}
          onScrubPercent={handleScrubPercent}
        />
      )}

      <main id="main">
        {route === '/' && (
          <>
            <HeroSection
              env={env}
              liveRelease={latest}
              onJumpToDownload={jumpToDownload}
              onSelectEngine={handleSelectEngineFromHero}
            />
            <DatabasesSection
              selectedEngineId={selectedEngineId}
              onSelectEngineId={setSelectedEngineId}
            />
            <CustomizationSecuritySection />
            <ArchitectureBento />
            <PinnedPipelineSection />
            <EcosystemSection onJumpToDownload={jumpToDownload} />
            <OwnershipSection onJumpToDownload={jumpToDownload} />
            <BenchmarksSection />
            <FaqSection />
            <DownloadSection
              env={env}
              liveRelease={latest}
              onNavigateReleases={() => handleNavigateRoute('/releases')}
              onNavigateRegistries={() => handleNavigateRoute('/download', 'registries')}
            />
          </>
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
      </main>

      <SiteFooter liveRelease={latest} onNavigateRoute={handleNavigateRoute} />
    </div>
  );
}
