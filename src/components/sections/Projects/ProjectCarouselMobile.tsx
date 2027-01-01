import { useEffect, useRef } from 'react';
import { Badge, MediaFrame, statusToBadgeTone } from '@/components/ui';
import { usePrefersReducedMotion } from '@/hooks';
import { cn } from '@/lib/cn';
import type { ProjectItem } from '@/types/portfolio';

export interface ProjectCarouselMobileProps {
  projects: readonly ProjectItem[];
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onOpenProject: (projectId: string) => void;
}

/**
 * Native horizontal CSS scroll-snap carousel for mobile & compact portrait tablets.
 * Zero 3D transform overhead, native touch momentum, peek-next framing.
 */
export function ProjectCarouselMobile({
  projects,
  activeIndex,
  onActiveIndexChange,
  onOpenProject,
}: ProjectCarouselMobileProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const reducedMotion = usePrefersReducedMotion();
  const programmaticScrollRef = useRef(false);
  const lastScrollDrivenIndexRef = useRef<number | null>(null);
  const releaseTimerRef = useRef<number | null>(null);

  const scrollToSlide = (index: number) => {
    const slide = slideRefs.current[index];
    if (!slide) {
      return;
    }

    programmaticScrollRef.current = true;
    lastScrollDrivenIndexRef.current = null;
    if (releaseTimerRef.current !== null) {
      window.clearTimeout(releaseTimerRef.current);
    }

    slide.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    });

    onActiveIndexChange(index);
    releaseTimerRef.current = window.setTimeout(() => {
      programmaticScrollRef.current = false;
      releaseTimerRef.current = null;
    }, 450);
  };

  // Sync activeIndex ONLY when changed externally (arrows/dots), never fighting touch swipes
  useEffect(() => {
    if (lastScrollDrivenIndexRef.current === activeIndex) {
      lastScrollDrivenIndexRef.current = null;
      return;
    }

    const scroller = scrollerRef.current;
    const slide = slideRefs.current[activeIndex];
    if (!scroller || !slide) {
      return;
    }

    const scrollerCenter = scroller.scrollLeft + scroller.clientWidth / 2;
    const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
    if (Math.abs(scrollerCenter - slideCenter) > 12) {
      programmaticScrollRef.current = true;
      if (releaseTimerRef.current !== null) {
        window.clearTimeout(releaseTimerRef.current);
      }
      slide.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      });
      releaseTimerRef.current = window.setTimeout(() => {
        programmaticScrollRef.current = false;
        releaseTimerRef.current = null;
      }, 450);
    }
  }, [activeIndex, reducedMotion]);

  // Track active centered slide while user swipes
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }

    let rafId = 0;

    const handleScroll = () => {
      if (programmaticScrollRef.current || rafId !== 0) {
        return;
      }

      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const center = scroller.scrollLeft + scroller.clientWidth / 2;
        let closestIndex = activeIndex;
        let closestDistance = Number.POSITIVE_INFINITY;

        slideRefs.current.forEach((slide, idx) => {
          if (!slide) {
            return;
          }
          const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
          const dist = Math.abs(slideCenter - center);
          if (dist < closestDistance) {
            closestDistance = dist;
            closestIndex = idx;
          }
        });

        if (closestIndex !== activeIndex) {
          lastScrollDrivenIndexRef.current = closestIndex;
          onActiveIndexChange(closestIndex);
        }
      });
    };

    scroller.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', handleScroll);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      if (releaseTimerRef.current !== null) {
        window.clearTimeout(releaseTimerRef.current);
      }
    };
  }, [activeIndex, onActiveIndexChange]);

  const handleSlideClick = (index: number, projectId: string) => {
    if (index !== activeIndex) {
      scrollToSlide(index);
      return;
    }
    onOpenProject(projectId);
  };

  return (
    <div
      ref={scrollerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Selected products"
      className="no-scrollbar flex w-full snap-x snap-mandatory gap-4 overflow-x-auto px-[var(--container-pad-x)] py-3"
    >
      {projects.map((project, index) => {
        const isActive = index === activeIndex;
        const primaryMedia = project.media[0];

        return (
          <button
            key={project.id}
            ref={(el) => {
              slideRefs.current[index] = el;
            }}
            type="button"
            onClick={() => handleSlideClick(index, project.id)}
            aria-label={
              isActive
                ? `Open ${project.name} details`
                : `Center ${project.name}`
            }
            className={cn(
              'relative flex w-[84vw] max-w-[390px] shrink-0 snap-center flex-col overflow-hidden rounded-lg border text-left transition-[border-color,background-color,opacity,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent',
              isActive
                ? 'border-[#F36631]/35 bg-[#111111] opacity-100 shadow-[0_16px_40px_rgba(0,0,0,.45)]'
                : 'border-white/10 bg-[#0A0A0A] opacity-78',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'absolute inset-x-0 top-0 z-10 h-[3px] bg-accent transition-opacity',
                isActive ? 'opacity-100' : 'opacity-0',
              )}
            />

            <div className="p-3 pb-0">
              <MediaFrame
                asset={{
                  fallbackSrc: `/images/projects/${project.id}_cylinderImage.png`,
                  alt: `${project.name} cylindrical showcase`,
                  width: 1600,
                  height: 1000,
                  objectFit: 'cover',
                }}
                placeholderLabel={primaryMedia?.placeholderLabel ?? project.name}
                placeholderMeta={String(index + 1).padStart(2, '0')}
                placeholderVariant={primaryMedia?.kind === 'video' ? 'video' : 'project'}
                aspectRatio="16 / 10"
                className="h-auto w-full rounded-md bg-[#111111]"
              />
            </div>

            <div className="flex flex-col gap-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="tabular-nums font-mono text-[0.7rem] font-semibold text-text-muted">
                  {String(index + 1).padStart(2, '0')} / 0{projects.length}
                </span>
                <Badge tone={statusToBadgeTone(project.status)} withDot>
                  {project.status === 'live'
                    ? 'Live'
                    : project.status === 'in-development'
                      ? 'In Dev'
                      : 'Demo'}
                </Badge>
              </div>
              <span className="font-display text-lg font-bold tracking-[-0.02em] text-[#F7F4EC]">
                {project.name}
              </span>
              <span className="font-body text-xs text-text-muted">{project.category}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
