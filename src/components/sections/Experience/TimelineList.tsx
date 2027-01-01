import { useRef } from 'react';
import { cn } from '@/lib/cn';
import { gsap, MOTION_QUERIES, useGSAP } from '@/lib/gsap';
import type { ExperienceEntry } from '@/types/portfolio';

export interface TimelineListProps {
  entries: readonly ExperienceEntry[];
}

/**
 * Refined editorial timeline for professional roles.
 * Intentionally avoids generic card grids and never fabricates missing dates,
 * responsibilities, or impact metrics.
 */
export function TimelineList({ entries }: TimelineListProps) {
  const timelineRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const timeline = timelineRef.current;
      if (!timeline) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERIES.reducedMotion, () => {
        gsap.set('[data-timeline-line], [data-timeline-node]', { clearProps: 'transform,opacity,scale' });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const line = timeline.querySelector<HTMLElement>('[data-timeline-line]');
        if (line) {
          gsap.fromTo(
            line,
            { scaleY: 0, transformOrigin: 'top center' },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: timeline,
                start: 'top 76%',
                end: 'bottom 38%',
                scrub: 1,
              },
            },
          );
        }

        const nodes = gsap.utils.toArray<HTMLElement>('[data-timeline-node]', timeline);
        nodes.forEach((node) => {
          const row = node.closest<HTMLElement>('[data-timeline-row]');
          gsap.set(node, { scale: 0.72, opacity: 0.45 });
          gsap.to(node, {
            scale: 1,
            opacity: 1,
            duration: 0.28,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: row ?? node,
              start: 'top 72%',
              toggleActions: 'play reverse play reverse',
            },
          });
        });
      });
    },
    { scope: timelineRef },
  );

  return (
    <div ref={timelineRef} className="relative flex flex-col">
      {/* Continuous vertical editorial hairline on tablet/desktop */}
      <span
        aria-hidden="true"
        data-timeline-line
        className="pointer-events-none absolute top-3 bottom-3 left-[7px] hidden w-px bg-border-hairline md:block"
      />

      <ol className="flex flex-col" role="list">
        {entries.map((entry, index) => {
          const hasDetails = Boolean(entry.description || entry.responsibilities.length > 0);

          return (
            <li
              key={entry.id}
              data-exp-reveal
              data-timeline-row
              className={cn(
                'group/timeline relative grid gap-4 border-t border-border-hairline py-8 transition-[border-color,background-color] duration-300 sm:py-10 md:grid-cols-12 md:gap-8 md:pl-10 md:hover:bg-bg-secondary/35',
                index === entries.length - 1 && 'border-b',
              )}
            >
              {/* Timeline milestone dot */}
              <span
                aria-hidden="true"
                data-timeline-node
                className="absolute top-11 left-[2px] hidden h-[11px] w-[11px] rounded-full border-2 border-bg-primary bg-accent md:block"
              />

              {/* Index & Duration column */}
              <div className="flex flex-row items-center gap-4 md:col-span-3 md:flex-col md:items-start md:gap-1.5">
                <span className="tabular-nums font-mono text-xs font-semibold tracking-[0.08em] text-text-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="font-body text-sm font-semibold text-text-primary">
                  {entry.duration}
                </span>
                {entry.dateRange ? (
                  <span className="font-mono text-xs text-text-muted">{entry.dateRange}</span>
                ) : null}
              </div>

              {/* Organization & Role column */}
              <div className="flex flex-col gap-1.5 md:col-span-5">
                <h3 className="font-display-tight text-[clamp(1.65rem,3vw,2.35rem)] font-bold text-text-primary">
                  {entry.organization}
                </h3>
                <p className="font-body text-base font-medium text-text-muted">
                  {entry.role}
                </p>
              </div>

              {/* Optional expandable detail column (clean until owner adds content) */}
              <div className="flex flex-col gap-3 md:col-span-4 md:justify-center">
                {entry.description ? (
                  <p className="font-body text-sm leading-relaxed text-text-muted">
                    {entry.description}
                  </p>
                ) : null}

                {entry.responsibilities.length > 0 ? (
                  <ul className="flex flex-col gap-2 font-body text-sm text-text-primary" role="list">
                    {entry.responsibilities.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {!hasDetails ? (
                  <p className="font-mono text-[0.72rem] uppercase tracking-[0.1em] text-text-muted">
                    Dates &amp; role notes reserved
                  </p>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
