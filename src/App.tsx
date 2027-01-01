import { lazy, Suspense } from 'react';
import {
  CustomCursor,
  FloatingNav,
  Footer,
  ScrollProgressBar,
  SectionCounter,
  EdgeVisualSystem,
  SkipLink,
} from '@/components/layout';
import { ProjectDetailModal } from '@/components/overlays';
import { BeyondSection } from '@/components/sections/Beyond';
import { ContactSection } from '@/components/sections/Contact';
import { ExperienceSection } from '@/components/sections/Experience';
import { HeroSection } from '@/components/sections/Hero';
import { ProjectsSection } from '@/components/sections/Projects';
import { SkillsSection } from '@/components/sections/Skills';
import { OverlayProvider, useOverlay } from '@/context/OverlayContext';
import { useActiveSection, useLenis, useSectionAnalytics } from '@/hooks';

// Lazy-load interactive piano modal & Web Audio synth only when opened
const LazyPianoModal = lazy(() => import('@/components/overlays/PianoModal'));

function PortfolioShell() {
  const { activeSection, navTone } = useActiveSection();
  const { isPianoOpen, isAnyOverlayOpen, closePiano } = useOverlay();

  // Single global Lenis smooth-scroll controller synchronized with GSAP ScrollTrigger
  useLenis(isAnyOverlayOpen);
  useSectionAnalytics();

  return (
    <>
      <SkipLink />
      <ScrollProgressBar />
      <SectionCounter activeSection={activeSection} />
      <EdgeVisualSystem activeSection={activeSection} tone={navTone} />
      <FloatingNav activeSection={activeSection} tone={navTone} />
      <CustomCursor activeSection={activeSection} />

      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <HeroSection />
        <ProjectsSection />
        <ExperienceSection />
        <SkillsSection />
        <BeyondSection />
        <ContactSection />
      </main>

      <Footer />
      <ProjectDetailModal />

      {isPianoOpen ? (
        <Suspense fallback={null}>
          <LazyPianoModal isOpen={isPianoOpen} onClose={closePiano} />
        </Suspense>
      ) : null}
    </>
  );
}

export default function App() {
  return (
    <OverlayProvider>
      <PortfolioShell />
    </OverlayProvider>
  );
}
