import { useRef, useState } from 'react';
import { SectionHeader } from '@/components/ui';
import { skillsData } from '@/data/skills';
import { EASE, gsap, MOTION_QUERIES, useGSAP } from '@/lib/gsap';
import { DisciplineGroup } from './DisciplineGroup';

/**
 * Section 04 — Technical Arsenal.
 * Editorial hairline-ruled index across seven engineering disciplines.
 * Zero card grids, progress bars, or artificial proficiency ratings.
 */
export function SkillsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERIES.reducedMotion, () => {
        gsap.set('[data-skill-reveal]', { clearProps: 'transform,opacity' });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const list = section.querySelector<HTMLElement>('[data-skills-list]');
        if (!list) {
          return;
        }

        // Single calm group reveal instead of noisy per-pill animation
        const groups = gsap.utils.toArray<HTMLElement>('[data-skill-reveal]', list);
        gsap.fromTo(
          groups,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: EASE.editorial,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: list,
              start: 'top 84%',
              once: true,
            },
          },
        );
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="skills"
      aria-labelledby="skills-heading"
      className="scroll-mt-24 border-b border-border-hairline bg-bg-secondary"
    >
      <div className="editorial-container editorial-section flex flex-col gap-12 sm:gap-14">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            index="04"
            eyebrow="Capabilities"
            title={<span id="skills-heading">Technical Arsenal</span>}
            description="Technologies organized by engineering discipline — demonstrated through shipped products rather than arbitrary scores."
          />

          <span className="font-mono text-xs uppercase tracking-[0.12em] text-text-muted lg:pb-2">
            {skillsData.length} Disciplines &middot; Click row for notes
          </span>
        </div>

        <div data-skills-list className="flex flex-col">
          {skillsData.map((discipline, index) => (
            <DisciplineGroup
              key={discipline.id}
              discipline={discipline}
              isExpanded={expandedId === discipline.id}
              isLast={index === skillsData.length - 1}
              onToggle={() =>
                setExpandedId((current) =>
                  current === discipline.id ? null : discipline.id,
                )
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
