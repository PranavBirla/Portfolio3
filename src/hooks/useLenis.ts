import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { registerLenis } from '@/lib/smoothScroll';
import { usePrefersReducedMotion } from './useMediaQuery';

/**
 * Single global Lenis smooth-scroll controller synchronized with GSAP ScrollTrigger.
 * - Desktop wheel & trackpad feel fluid via a single GSAP ticker loop (autoRaf: false).
 * - Mobile touch stays 100% native (syncTouch: false) for natural gesture momentum.
 * - Respects prefers-reduced-motion (Lenis is not instantiated at all).
 * - Pauses cleanly whenever an overlay modal is open without trapping background state.
 */
export function useLenis(isPaused: boolean): void {
  const reducedMotion = usePrefersReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || reducedMotion) {
      registerLenis(null);
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.088,
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.95,
      touchMultiplier: 1,
      autoRaf: false,
      anchors: false,
    });

    lenisRef.current = lenis;
    registerLenis(lenis);

    const handleScroll = () => {
      ScrollTrigger.update();
    };

    const handleTicker = (timeSec: number) => {
      lenis.raf(timeSec * 1000);
    };

    lenis.on('scroll', handleScroll);
    gsap.ticker.add(handleTicker);
    gsap.ticker.lagSmoothing(0);

    // Refresh pin offsets after self-hosted variable fonts finish loading
    let cancelled = false;
    if ('fonts' in document) {
      void document.fonts.ready.then(() => {
        if (!cancelled) {
          ScrollTrigger.refresh();
        }
      });
    }

    const refreshOnLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', refreshOnLoad);
    document.querySelectorAll<HTMLImageElement>('img').forEach((image) => {
      if (!image.complete) {
        image.addEventListener('load', refreshOnLoad, { once: true });
      }
    });

    return () => {
      cancelled = true;
      window.removeEventListener('load', refreshOnLoad);
      gsap.ticker.remove(handleTicker);
      lenis.off('scroll', handleScroll);
      lenis.destroy();
      lenisRef.current = null;
      registerLenis(null);
    };
  }, [reducedMotion]);

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) {
      return;
    }

    if (isPaused) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [isPaused]);
}
