import type { RefObject } from 'react';
import { Badge, statusToBadgeTone } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { ProjectItem } from '@/types/portfolio';
import type { GalleryGeometry } from './useGalleryController';

export interface ProductGalleryPerspectiveProps {
  projects: readonly ProjectItem[];
  activeIndex: number;
  isDragging: boolean;
  geometry: GalleryGeometry;
  cardRefs: RefObject<Array<HTMLDivElement | null>>;
  onCardClick: (index: number) => void;
  pointerHandlers: {
    onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (event: React.PointerEvent<HTMLDivElement>) => void;
    onLostPointerCapture: () => void;
  };
}

const projectImages: Record<string, string> = {
  keinote: '/images/projects/keinote_cylinderImage.png',
  'tlc-vault': '/images/projects/tlc-vault_cylinderImage.png',
  gridsift: '/images/projects/gridsift_cylinderImage.png',
  resee: '/images/projects/resee_cylinderImage.png',
  apoint: '/images/projects/apoint_cylinderImage.png',
  'tlc-bot': '/images/projects/tlc-bot_cylinderImage.png',
};

const projectAccents: Record<string, { light: string; edge: string }> = {
  keinote: { light: 'rgba(243,102,49,.14)', edge: 'rgba(243,102,49,.55)' },
  'tlc-vault': { light: 'rgba(216,75,66,.13)', edge: 'rgba(216,75,66,.50)' },
  gridsift: { light: 'rgba(247,244,236,.10)', edge: 'rgba(247,244,236,.34)' },
  resee: { light: 'rgba(243,102,49,.12)', edge: 'rgba(243,102,49,.48)' },
  apoint: { light: 'rgba(216,75,66,.11)', edge: 'rgba(216,75,66,.46)' },
  'tlc-bot': { light: 'rgba(243,102,49,.15)', edge: 'rgba(243,102,49,.58)' },
};

export function ProductGalleryPerspective({
  projects,
  activeIndex,
  isDragging,
  geometry,
  cardRefs,
  onCardClick,
  pointerHandlers,
}: ProductGalleryPerspectiveProps) {
  const cardHeight = Math.round(geometry.cardWidth * 0.625);

  return (
    <div
      className={cn(
        'relative flex w-full select-none items-center justify-center overflow-x-clip touch-pan-y',
        isDragging ? 'cursor-grabbing' : 'cursor-grab',
      )}
      style={{
        perspective: `${geometry.perspective}px`,
        perspectiveOrigin: '50% 50%',
        minHeight: `${cardHeight + 40}px`,
      }}
      data-cursor="project"
      data-cursor-label={isDragging ? 'DRAG' : undefined}
      {...pointerHandlers}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-[120] w-16 bg-gradient-to-r from-[#050505] to-transparent lg:w-28"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-[120] w-16 bg-gradient-to-l from-[#050505] to-transparent lg:w-28"
      />

      <div
        className="relative h-full w-full"
        style={{ height: `${cardHeight}px`, transformStyle: 'preserve-3d' }}
      >
        {projects.map((project, index) => {
          const isActive = index === activeIndex;
          const distance = Math.abs(index - activeIndex);
          const isTabbable = distance <= 1;

          return (
            <div
              key={project.id}
              ref={(element) => { cardRefs.current[index] = element; }}
              className="absolute top-1/2 left-1/2 will-change-transform"
              style={{ width: `${geometry.cardWidth}px`, height: `${cardHeight}px` }}
              data-cursor="project"
              data-cursor-label={isActive ? 'VIEW' : 'FOCUS'}
            >
              <button
                type="button"
                onClick={() => onCardClick(index)}
                tabIndex={isTabbable ? 0 : -1}
                data-cursor="project"
                data-cursor-label={isActive ? 'VIEW' : 'FOCUS'}
                aria-label={isActive ? `Open ${project.name} details` : `Bring ${project.name} to the center`}
                className={cn(
                  'group relative h-full w-full overflow-hidden rounded-md border text-left transition-[border-color,background-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-1 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent',
                  isActive
                    ? 'border-[#F36631]/55 bg-[#101010] shadow-[0_24px_70px_rgba(0,0,0,.58),0_12px_36px_rgba(243,102,49,.08)]'
                    : 'border-white/10 bg-[#0A0A0A] shadow-[0_12px_36px_rgba(0,0,0,.32)]',
                )}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[8] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(circle at 72% 18%, ${projectAccents[project.id]?.light ?? 'rgba(243,102,49,.12)'}, transparent 38%)`,
                  }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[9] rounded-[inherit]"
                  style={{
                    boxShadow: isActive
                      ? `inset 0 1px 0 ${projectAccents[project.id]?.edge ?? 'rgba(243,102,49,.48)'}, inset 0 -18px 38px rgba(0,0,0,.12)`
                      : 'inset 0 1px 0 rgba(255,255,255,.08)',
                  }}
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-x-0 top-0 z-10 h-[2px] bg-[#F36631] transition-opacity',
                    isActive ? 'opacity-100' : 'opacity-0',
                  )}
                />
                <img
                  src={projectImages[project.id] ?? project.thumbnail?.fallbackSrc}
                  alt={project.thumbnail?.alt ?? `${project.name} interface`}
                  width={1600}
                  height={1000}
                  loading={isActive ? 'eager' : 'lazy'}
                  decoding="async"
                  draggable={false}
                  className={cn(
                    'h-full w-full object-cover object-center transition-transform duration-500 ease-out',
                    isActive ? 'scale-[1.02] group-hover:scale-[1.045]' : 'scale-[1.01] group-hover:scale-[1.025]',
                  )}
                />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 py-3 sm:px-5 sm:py-4">
                  <div className="flex min-w-0 flex-col gap-1">
                    <span className="truncate font-display text-lg font-bold text-[#F7F4EC] sm:text-xl">
                      {project.name}
                    </span>
                    <Badge tone={statusToBadgeTone(project.status)} withDot>
                      {project.statusLabel}
                    </Badge>
                  </div>
                  <span className="tabular-nums shrink-0 font-mono text-xs font-semibold text-white/60">
                    {String(index + 1).padStart(2, '0')} / 0{projects.length}
                  </span>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
