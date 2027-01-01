import { useId } from 'react';
import { Icon } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { SkillDiscipline } from '@/types/portfolio';

export interface DisciplineGroupProps {
  discipline: SkillDiscipline;
  isExpanded: boolean;
  onToggle: () => void;
  isLast: boolean;
}

/**
 * Editorial typographic ledger row for one engineering discipline.
 * All technologies stay visible immediately (no hidden skills, no ratings, no bars);
 * expanding reveals a concise discipline note.
 */
export function DisciplineGroup({
  discipline,
  isExpanded,
  onToggle,
  isLast,
}: DisciplineGroupProps) {
  const panelId = useId();

  return (
    <div
      data-skill-reveal
      className={cn(
        'group border-t border-border-hairline transition-[background-color,border-color] duration-300 hover:bg-bg-primary/35',
        isLast && 'border-b',
        isExpanded && 'bg-bg-primary/55',
      )}
    >
      <div className="grid gap-4 py-6 sm:py-7 md:grid-cols-12 md:items-start md:gap-8 md:px-2">
        {/* Index + Discipline Title (interactive expand toggle) */}
        <div className="md:col-span-5">
          <button
            type="button"
            data-cursor="interactive"
            aria-expanded={isExpanded}
            aria-controls={panelId}
            onClick={onToggle}
            className="flex w-full items-start justify-between gap-4 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <div className="flex items-baseline gap-4">
              <span
                className={cn(
                  'tabular-nums font-mono text-xs font-semibold tracking-[0.08em] transition-colors',
                  isExpanded ? 'text-accent' : 'text-text-muted group-hover:text-accent',
                )}
              >
                {discipline.index}
              </span>
              <h3 className="font-display text-[clamp(1.25rem,2.1vw,1.7rem)] font-bold tracking-[-0.025em] text-text-primary">
                {discipline.title}
              </h3>
            </div>

            <span
              aria-hidden="true"
              className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-pill border border-border-hairline text-text-muted transition-[border-color,color,transform] duration-200 group-hover:border-border-strong group-hover:text-text-primary md:hidden"
            >
              <Icon name={isExpanded ? 'minus' : 'plus'} size={14} />
            </span>
          </button>

          {/* Expandable summary note via smooth CSS grid-rows transition */}
          <div
            id={panelId}
            className={cn(
              'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
              isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
            )}
          >
            <div className="overflow-hidden">
              <p className="max-w-md pt-2.5 pl-8 font-body text-sm leading-relaxed text-text-muted">
                {discipline.summary}
              </p>
            </div>
          </div>
        </div>

        {/* Technologies typographic cluster (always visible, zero proficiency bars) */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 md:col-span-6 md:pt-1">
          {discipline.technologies.map((tech, index) => (
            <span
              key={tech}
              className="inline-flex items-center gap-2.5 rounded-sm px-1 py-0.5 font-body text-sm font-medium text-text-primary transition-[color,background-color,transform] duration-200 hover:-translate-y-px hover:bg-bg-primary hover:text-accent sm:text-[0.95rem]"
            >
              <span>{tech}</span>
              {index < discipline.technologies.length - 1 ? (
                <span aria-hidden="true" className="h-1 w-1 rounded-full bg-border-muted/70" />
              ) : null}
            </span>
          ))}
        </div>

        {/* Desktop expand indicator */}
        <div className="hidden justify-end md:col-span-1 md:flex md:pt-1">
          <button
            type="button"
            data-cursor="interactive"
            aria-label={
              isExpanded ? `Collapse ${discipline.title} details` : `Expand ${discipline.title} details`
            }
            aria-expanded={isExpanded}
            aria-controls={panelId}
            onClick={onToggle}
            className={cn(
              'inline-flex h-8 w-8 items-center justify-center rounded-pill border transition-colors duration-200',
              isExpanded
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-border-hairline text-text-muted hover:border-border-strong hover:text-text-primary',
            )}
          >
            <Icon name={isExpanded ? 'minus' : 'plus'} size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
