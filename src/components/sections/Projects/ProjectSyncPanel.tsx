import { useRef } from 'react';
import { Badge, Icon, statusToBadgeTone } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { ProjectItem } from '@/types/portfolio';

export interface ProjectSyncPanelProps {
  projects: readonly ProjectItem[];
  activeIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onSelectIndex: (index: number) => void;
  onOpenProject: (projectId: string) => void;
}

/**
 * Warm editorial active-product metadata band synchronized with the gallery.
 */
export function ProjectSyncPanel({
  projects,
  activeIndex,
  onPrev,
  onNext,
  onSelectIndex,
  onOpenProject,
}: ProjectSyncPanelProps) {
  const project = projects[activeIndex] ?? projects[0];
  if (!project) {
    return null;
  }

  const isFirst = activeIndex === 0;
  const isLast = activeIndex === projects.length - 1;
  const viewButtonRef = useRef<HTMLButtonElement>(null);

  const handleMagneticMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!window.matchMedia('(pointer: fine)').matches) {
      return;
    }
    const button = viewButtonRef.current;
    if (!button) {
      return;
    }
    const rect = button.getBoundingClientRect();
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);
    button.style.transform = `translate3d(${(x * 0.14).toFixed(2)}px, ${(y * 0.14).toFixed(2)}px, 0)`;
  };

  const resetMagneticButton = () => {
    if (viewButtonRef.current) {
      viewButtonRef.current.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  return (
    <div className="editorial-container">
      <div className="flex flex-col gap-3 border-t border-white/10 pt-4 lg:grid lg:grid-cols-12 lg:items-end lg:gap-8">
        {/* Active Product Copy */}
        <div
          key={project.id}
          className="animate-panel-reveal flex flex-col gap-2 lg:col-span-7"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="tabular-nums font-mono text-xs font-semibold tracking-[0.1em] text-text-muted">
              {String(activeIndex + 1).padStart(2, '0')} / 0{projects.length}
            </span>
            <Badge tone={statusToBadgeTone(project.status)} withDot>
              {project.statusLabel}
            </Badge>
            <span className="font-body text-xs font-medium uppercase tracking-[0.1em] text-text-muted">
              {project.category}
            </span>
          </div>

          <h3 className="font-display-tight text-[clamp(1.5rem,2.6vw,2.25rem)] font-bold text-[#F7F4EC]">
            {project.name}
          </h3>

          <p className="max-w-2xl font-body text-sm leading-relaxed text-text-muted sm:text-[0.975rem]">
            {project.shortDescription}
          </p>

          {project.subProducts && project.subProducts.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {project.subProducts.map((sub) => (
                <span
                  key={sub.id}
                  className="inline-flex items-center gap-1.5 rounded-pill border border-border-hairline bg-white px-3 py-1 font-mono text-xs font-semibold text-text-primary"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {sub.name}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {/* Synchronized Controls & Primary CTA */}
        <div className="flex flex-col gap-5 lg:col-span-5 lg:items-end">
          <div className="flex flex-wrap items-center gap-3">
            <button
              ref={viewButtonRef}
              type="button"
              data-cursor="button"
              onClick={() => onOpenProject(project.id)}
              onPointerMove={handleMagneticMove}
              onPointerLeave={resetMagneticButton}
              onBlur={resetMagneticButton}
              className="group relative inline-flex min-h-11 items-center justify-center gap-2 overflow-hidden rounded-pill border border-white/20 bg-black/30 px-5 py-2.5 font-body text-sm font-semibold text-[#F7F4EC] transition-[transform,background-color,border-color,box-shadow] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#F36631] hover:border-[#F36631]/70 hover:bg-[#F36631]/12 hover:shadow-[0_0_22px_rgba(243,102,49,0.12)]"
            >
              <span className="absolute inset-0 scale-x-0 bg-[#F36631]/12 transition-transform duration-300 group-hover:scale-x-100 origin-left" />
              <span className="relative">View Product</span>
              <Icon name="arrow-up-right" size={16} />
            </button>

            <div className="flex items-center gap-2" role="group" aria-label="Product navigation">
              <button
                type="button"
                data-cursor="button"
                onClick={onPrev}
                disabled={isFirst}
                aria-label="Previous product"
                className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-white/15 bg-black/30 text-[#F7F4EC] transition-colors hover:border-[#F36631]/60 hover:bg-[#F36631]/10 disabled:pointer-events-none disabled:opacity-35"
              >
                <Icon name="arrow-left" size={17} />
              </button>
              <button
                type="button"
                data-cursor="button"
                onClick={onNext}
                disabled={isLast}
                aria-label="Next product"
                className="inline-flex h-11 w-11 items-center justify-center rounded-pill border border-white/15 bg-black/30 text-[#F7F4EC] transition-colors hover:border-[#F36631]/60 hover:bg-[#F36631]/10 disabled:pointer-events-none disabled:opacity-35"
              >
                <Icon name="arrow-right" size={17} />
              </button>
            </div>
          </div>

          {/* Indicator Dots */}
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Select a product"
          >
            {projects.map((item, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`${String(index + 1).padStart(2, '0')} ${item.name}`}
                  onClick={() => onSelectIndex(index)}
                  className={cn(
                    'h-2 rounded-pill transition-[width,background-color] duration-250 ease-out focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent',
                    isActive
                      ? 'w-7 bg-accent'
                      : 'w-2 bg-border-muted/55 hover:bg-text-muted',
                  )}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
