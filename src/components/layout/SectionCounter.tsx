import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import type { SectionId } from '@/types/portfolio';

const SECTION_ORDER: readonly SectionId[] = [
  'hero',
  'work',
  'experience',
  'skills',
  'beyond',
  'contact',
];

export interface SectionCounterProps {
  activeSection: SectionId;
}

export function SectionCounter({ activeSection }: SectionCounterProps) {
  const currentRef = useRef<HTMLSpanElement>(null);
  const previousIndex = useRef(1);

  useEffect(() => {
    const currentIndex = SECTION_ORDER.indexOf(activeSection);
    const nextIndex = currentIndex >= 0 ? currentIndex + 1 : 1;
    const current = currentRef.current;
    if (!current) {
      return;
    }

    if (previousIndex.current === nextIndex) {
      return;
    }

    gsap
      .timeline()
      .to(current, {
        y: -5,
        opacity: 0,
        duration: 0.14,
        ease: 'power2.in',
      })
      .set(current, {
        textContent: String(nextIndex).padStart(2, '0'),
        y: 5,
      })
      .to(current, {
        y: 0,
        opacity: 1,
        duration: 0.24,
        ease: 'power2.out',
      });

    previousIndex.current = nextIndex;
  }, [activeSection]);

  return (
    <div
      aria-label={`Section ${SECTION_ORDER.indexOf(activeSection) >= 0 ? SECTION_ORDER.indexOf(activeSection) + 1 : 1} of ${SECTION_ORDER.length}`}
      className="pointer-events-none fixed bottom-5 left-5 z-[90] hidden items-baseline gap-1.5 font-mono tabular-nums text-[0.64rem] font-semibold tracking-[0.12em] text-text-muted sm:flex"
    >
      <span className="h-px w-5 bg-accent/70" />
      <span
        ref={currentRef}
        className="inline-block min-w-[1.4em] text-text-primary"
      >
        01
      </span>
      <span aria-hidden="true" className="text-border-muted">/</span>
      <span className="text-text-muted">{String(SECTION_ORDER.length).padStart(2, '0')}</span>
    </div>
  );
}
