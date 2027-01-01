import { useCallback, useEffect, useRef, useState } from 'react';
import { useOverlay } from '@/context/OverlayContext';
import { projectsData } from '@/data/projects';
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks';
import { ProjectCarouselMobile } from './ProjectCarouselMobile';
import { ProductGalleryPerspective } from './ProductGalleryPerspective';
import { ProjectsFlipHeading } from './ProjectsFlipHeading';
import { ProjectSyncPanel } from './ProjectSyncPanel';
import { useGalleryController } from './useGalleryController';

/**
 * Section 02 — Projects to Products.
 * Warm editorial (#F7F7F2) open perspective-based horizontal product exhibition.
 * - Desktop & tablet (>= 768px): Smooth physical 3D cylindrical gallery.
 * - Mobile (< 768px): Simplified native horizontal project carousel.
 */
export function ProjectsSection() {
  const pinContainerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const isGalleryViewport = useMediaQuery('(min-width: 900px)');
  const reducedMotion = usePrefersReducedMotion();
  const { isAnyOverlayOpen, openProjectModal } = useOverlay();
  const galleryProjects = projectsData.filter((project) => project.id !== 'ai-agents');

  const [mobileIndex, setMobileIndex] = useState(0);

  const handleOpenByIndex = useCallback(
    (index: number) => {
      const target = galleryProjects[index];
      if (target) {
        openProjectModal(target.id);
      }
    },
    [openProjectModal],
  );

  const gallery = useGalleryController({
    count: galleryProjects.length,
    enabled: isGalleryViewport,
    isLocked: isAnyOverlayOpen,
    reducedMotion,
    pinContainerRef,
    cardRefs,
    onOpenActiveProject: handleOpenByIndex,
  });

  const activeIndex = isGalleryViewport ? gallery.activeIndex : mobileIndex;

  const handlePrev = useCallback(() => {
    if (isGalleryViewport) {
      gallery.goPrev();
      return;
    }
    setMobileIndex((prev) => Math.max(0, prev - 1));
  }, [gallery, isGalleryViewport]);

  const handleNext = useCallback(() => {
    if (isGalleryViewport) {
      gallery.goNext();
      return;
    }
    setMobileIndex((prev) => Math.min(galleryProjects.length - 1, prev + 1));
  }, [gallery, isGalleryViewport]);

  const handleSelectIndex = useCallback(
    (index: number) => {
      if (isGalleryViewport) {
        gallery.goToIndex(index);
        return;
      }
      setMobileIndex(index);
    },
    [gallery, isGalleryViewport],
  );

  useEffect(() => {
    if (!isGalleryViewport) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isAnyOverlayOpen || event.repeat || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest('input, textarea, select, [role="textbox"]'))
      ) {
        return;
      }

      const section = pinContainerRef.current?.closest<HTMLElement>('section');
      if (!section) {
        return;
      }
      const rect = section.getBoundingClientRect();
      if (rect.bottom <= 120 || rect.top >= window.innerHeight - 120) {
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        handlePrev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlePrev, handleNext, isAnyOverlayOpen, isGalleryViewport]);

  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="relative isolate scroll-mt-24 overflow-hidden border-b border-border-hairline bg-[#050505] text-[#F7F4EC]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 42% 38% at 50% 43%, rgba(243,102,49,0.075), transparent 72%), radial-gradient(ellipse 70% 55% at 50% 48%, rgba(255,255,255,0.025), transparent 78%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'linear-gradient(to bottom, transparent 8%, black 35%, black 72%, transparent 96%)',
        }}
      />
      <div
        ref={pinContainerRef}
        className="relative z-10 flex h-[100svh] min-h-[680px] max-h-[860px] flex-col justify-between gap-3 overflow-x-clip py-5 md:py-6 lg:py-7"
      >
        <div className="editorial-container relative z-30 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <ProjectsFlipHeading />

          <p
            className="max-w-xs font-body text-xs leading-relaxed text-text-muted sm:text-right"
          >
            {isGalleryViewport
              ? 'Scroll or drag to browse. Use arrows or keyboard navigation to browse.'
              : 'Swipe through six products and tap the active card for details.'}
          </p>
        </div>

        {isGalleryViewport ? (
          <div className="relative z-20 mx-auto h-[clamp(260px,38svh,430px)] w-full max-w-[1180px] px-2 sm:px-4">
            <ProductGalleryPerspective
              projects={galleryProjects}
              activeIndex={gallery.activeIndex}
              isDragging={gallery.isDragging}
              geometry={gallery.geometry}
              cardRefs={cardRefs}
              onCardClick={gallery.handleCardClick}
              pointerHandlers={gallery.pointerHandlers}
            />
          </div>
        ) : (
          <ProjectCarouselMobile
            projects={galleryProjects}
            activeIndex={mobileIndex}
            onActiveIndexChange={setMobileIndex}
            onOpenProject={openProjectModal}
          />
        )}

        <div className="relative z-30">
          <ProjectSyncPanel
            projects={galleryProjects}
            activeIndex={activeIndex}
            onPrev={handlePrev}
            onNext={handleNext}
            onSelectIndex={handleSelectIndex}
            onOpenProject={openProjectModal}
          />
        </div>
      </div>
    </section>
  );
}
