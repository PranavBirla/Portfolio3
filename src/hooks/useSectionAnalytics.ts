import { useEffect, useRef } from 'react';
import { usePostHog } from '@posthog/react';

export interface TrackedSection {
  id: string;
  name: string;
  index: number;
}

export const TRACKED_SECTIONS: readonly TrackedSection[] = [
  { id: 'hero', name: 'Hero', index: 1 },
  { id: 'work', name: 'Products', index: 2 },
  { id: 'experience', name: 'Experience & The Last Commit', index: 3 },
  { id: 'skills', name: 'Technical Arsenal', index: 4 },
  { id: 'beyond', name: 'Beyond Engineering', index: 5 },
  { id: 'contact', name: 'Contact', index: 6 },
];

export function useSectionAnalytics(): void {
  const posthog = usePostHog();
  const trackedSectionsRef = useRef(new Set<string>());
  const pendingTimersRef = useRef(new Map<string, number>());

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      return;
    }

    const timers = pendingTimersRef.current;
    const trackedSections = trackedSectionsRef.current;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const sectionId = entry.target.id;
          const section = TRACKED_SECTIONS.find((item) => item.id === sectionId);

          if (!section || trackedSections.has(sectionId) || !entry.isIntersecting) {
            if (!entry.isIntersecting) {
              const timerId = timers.get(sectionId);
              if (timerId !== undefined) {
                window.clearTimeout(timerId);
                timers.delete(sectionId);
              }
            }
            return;
          }

          if (timers.has(sectionId)) {
            return;
          }

          const timerId = window.setTimeout(() => {
            timers.delete(sectionId);
            if (trackedSections.has(sectionId)) {
              return;
            }

            trackedSections.add(sectionId);
            posthog.capture('portfolio_section_viewed', {
              section_id: section.id,
              section_name: section.name,
              section_index: section.index,
              viewport_width: window.innerWidth,
              viewport_height: window.innerHeight,
            });
          }, 700);

          timers.set(sectionId, timerId);
        });
      },
      { threshold: 0.25 },
    );

    TRACKED_SECTIONS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) {
        observer.observe(section);
      }
    });

    return () => {
      observer.disconnect();
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, [posthog]);
}
