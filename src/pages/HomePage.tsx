import { useCallback, useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import type { SiteRoute } from '../routes';
import type { EngineId } from '../utils/databaseEngines';
import type { DetectedEnvironment } from '../utils/osDetect';
import type { LiveGitHubRelease } from '../utils/githubReleases';
import { prefersReducedMotion } from '../utils/webglDetect';
import { IntroConductor } from '../components/IntroConductor';
import { RevealManager } from '../components/RevealManager';
import { ScrollRuler } from '../components/ruler/ScrollRuler';
import { HeroSection } from '../components/HeroSection';
import { DatabasesSection } from '../components/DatabasesSection';
import { CustomizationSecuritySection } from '../components/CustomizationSecuritySection';
import { ArchitectureBento } from '../components/ArchitectureBento';
import { PinnedPipelineSection } from '../components/PinnedPipelineSection';
import { EcosystemSection } from '../components/EcosystemSection';
import { OwnershipSection } from '../components/OwnershipSection';
import { BenchmarksSection } from '../components/BenchmarksSection';
import { FaqSection } from '../components/FaqSection';
import { DownloadSection } from '../components/DownloadSection';

interface HomePageProps {
  env: DetectedEnvironment;
  liveRelease: LiveGitHubRelease;
  selectedEngineId: EngineId;
  onSelectEngineId: (id: EngineId) => void;
  onNavigateRoute: (route: SiteRoute, sectionId?: string) => void;
  scrollToElement: (sectionId: string) => void;
  lenisRef: RefObject<Lenis | null>;
}

export function HomePage({
  env,
  liveRelease,
  selectedEngineId,
  onSelectEngineId,
  onNavigateRoute,
  scrollToElement,
  lenisRef,
}: HomePageProps) {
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
  }, [lenisRef]);

  const handleScrubPercent = useCallback((pct: number) => {
    if (typeof window === 'undefined') return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const targetY = pct * maxScroll;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { lerp: 0.22 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'auto' });
    }
  }, [lenisRef]);

  const jumpToDownload = useCallback(() => scrollToElement('download'), [scrollToElement]);

  const handleSelectEngineFromHero = useCallback(
    (engineId: EngineId) => {
      onSelectEngineId(engineId);
      scrollToElement('engines');
    },
    [onSelectEngineId, scrollToElement],
  );

  return (
    <>
      <IntroConductor />
      <RevealManager />
      <ScrollRuler onJumpToSection={scrollToElement} onScrubPercent={handleScrubPercent} />
      <HeroSection
        env={env}
        liveRelease={liveRelease}
        onJumpToDownload={jumpToDownload}
        onSelectEngine={handleSelectEngineFromHero}
      />
      <DatabasesSection
        selectedEngineId={selectedEngineId}
        onSelectEngineId={onSelectEngineId}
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
        liveRelease={liveRelease}
        onNavigateReleases={() => onNavigateRoute('/releases')}
        onNavigateRegistries={() => onNavigateRoute('/download', 'registries')}
      />
    </>
  );
}
