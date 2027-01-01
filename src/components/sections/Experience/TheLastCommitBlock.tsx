import { useRef } from 'react';
import { Icon } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { getProjectBySlug } from '@/data/projects';
import { usePrefersReducedMotion } from '@/hooks';
import { smoothScrollToSection } from '@/lib/smoothScroll';
import { EASE, gsap, MOTION_QUERIES, useGSAP } from '@/lib/gsap';
import type { ProjectItem, TheLastCommitInfo } from '@/types/portfolio';

export interface TheLastCommitBlockProps {
  data: TheLastCommitInfo;
}

/**
 * Premium, dark dimensional brand showcase for The Last Commit.
 */
export function TheLastCommitBlock({ data }: TheLastCommitBlockProps) {
  const { openProjectModal } = useOverlay();
  const reducedMotion = usePrefersReducedMotion();
  const blockRef = useRef<HTMLDivElement>(null);

  const linkedProducts: ProjectItem[] = data.productSlugs
    .map((slug) => getProjectBySlug(slug))
    .filter((project): project is ProjectItem => project !== undefined);

  const handleExploreClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (data.exploreUrl) {
      return;
    }
    event.preventDefault();
    smoothScrollToSection('work', reducedMotion);
  };

  useGSAP(
    () => {
      const block = blockRef.current;
      if (!block) {
        return;
      }

      const mm = gsap.matchMedia();
      mm.add(
        {
          canParallax: `${MOTION_QUERIES.finePointer} and (prefers-reduced-motion: no-preference)`,
        },
        (context) => {
          if (!context.conditions?.canParallax) {
            return;
          }

          const stage = block.querySelector<HTMLElement>('[data-tlc-stage]');
          const ring = block.querySelector<HTMLElement>('[data-tlc-ring]');
          if (!stage || !ring) {
            return;
          }

          const quickStageX = gsap.quickTo(stage, 'x', { duration: 0.72, ease: EASE.editorial });
          const quickStageY = gsap.quickTo(stage, 'y', { duration: 0.72, ease: EASE.editorial });
          const quickRingX = gsap.quickTo(ring, 'x', { duration: 0.95, ease: EASE.editorial });
          const quickRingY = gsap.quickTo(ring, 'y', { duration: 0.95, ease: EASE.editorial });

          const handlePointerMove = (event: PointerEvent) => {
            const rect = block.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) {
              return;
            }
            const normalizedX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
            const normalizedY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
            quickStageX(normalizedX * 8);
            quickStageY(normalizedY * 5);
            quickRingX(normalizedX * -12);
            quickRingY(normalizedY * -8);
          };

          const reset = () => {
            quickStageX(0);
            quickStageY(0);
            quickRingX(0);
            quickRingY(0);
          };

          block.addEventListener('pointermove', handlePointerMove, { passive: true });
          block.addEventListener('pointerleave', reset);
          return () => {
            block.removeEventListener('pointermove', handlePointerMove);
            block.removeEventListener('pointerleave', reset);
            reset();
          };
        },
      );

      mm.add(MOTION_QUERIES.reducedMotion, () => {
        gsap.set('[data-tlc-atmosphere], [data-tlc-stage], [data-tlc-ring]', {
          clearProps: 'transform,opacity',
        });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const atmosphere = block.querySelector<HTMLElement>('[data-tlc-atmosphere]');
        if (atmosphere) {
          gsap.fromTo(
            atmosphere,
            { y: -8, opacity: 0.92 },
            {
              y: 10,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: block,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.2,
              },
            },
          );
        }
      });
    },
    { scope: blockRef },
  );

  return (
    <div
      ref={blockRef}
      data-nav-theme="dark"
      className="relative isolate w-full overflow-hidden border-y border-white/10 bg-[#090909] text-[#F5F5F0]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_44%,rgba(255,255,255,0.055),transparent_28%),linear-gradient(135deg,#090909_0%,#101010_54%,#090909_100%)]"
        data-tlc-atmosphere
      />
      <div
        aria-hidden="true"
        className="absolute -right-[12%] top-[8%] h-[74%] w-[58%] rounded-[50%] border border-white/[0.055] bg-[#0d0d0d]/70 shadow-[-40px_30px_80px_rgba(0,0,0,0.52)] [transform:rotate(-12deg)_perspective(900px)_rotateY(-8deg)]"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[-20%] left-[-16%] h-[48%] w-[52%] rounded-[50%] border border-white/[0.045] bg-[#141414]/55 [transform:rotate(14deg)]"
      />

      <div className="editorial-container relative z-10 flex flex-col gap-12 py-20 sm:gap-14 sm:py-28">
        <div
          data-tlc-reveal
          className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(280px,420px)] lg:gap-16"
        >
          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#F36631]" />
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#A3A3A3]">
                {data.role}
              </span>
            </div>

            <h3 className="max-w-[760px] font-display-tight text-[clamp(2.8rem,7vw,6.25rem)] font-bold uppercase leading-[0.9] tracking-[-0.035em] text-[#F5F5F0]">
              {data.name}
              <span aria-hidden="true" className="text-[#F36631]">.</span>
            </h3>

            <p className="max-w-xl font-body text-[clamp(1.05rem,2vw,1.35rem)] leading-relaxed text-[#A3A3A3]">
              {data.statement}
            </p>

            <a
              href={data.exploreUrl ?? '#work'}
              target={data.exploreUrl ? '_blank' : undefined}
              rel={data.exploreUrl ? 'noopener noreferrer' : undefined}
              onClick={handleExploreClick}
              data-cursor="button"
              className="mt-2 inline-flex min-h-12 w-fit shrink-0 items-center gap-2.5 rounded-md border border-white/10 bg-[#1D1D1D] px-5 py-3 font-body text-sm font-semibold text-[#F5F5F0] shadow-[0_14px_34px_rgba(0,0,0,0.28)] transition-[background-color,border-color,transform] duration-200 hover:border-white/20 hover:bg-[#242424] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#F36631]"
            >
              <span>{data.exploreUrl ? 'Explore The Last Commit' : 'Explore TLC Products'}</span>
              <Icon name="arrow-up-right" size={16} className="text-[#F36631]" />
            </a>
          </div>

          <div
            data-tlc-stage
            className="relative mx-auto flex aspect-square w-full max-w-[390px] items-center justify-center will-change-transform"
          >
            <div
              data-tlc-ring
              className="absolute inset-[5%] rounded-full border border-white/10 bg-[#141414] shadow-[0_28px_70px_rgba(0,0,0,0.58),inset_0_1px_0_rgba(255,255,255,0.08)] will-change-transform"
            />
            <div className="absolute inset-[11%] overflow-hidden rounded-full border border-white/[0.14] bg-[#1D1D1D] shadow-[0_18px_44px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.10)]">
              {data.logo ? (
                <img
                  src={data.logo.fallbackSrc}
                  alt={data.logo.alt}
                  width={data.logo.width}
                  height={data.logo.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              ) : null}
            </div>
          </div>
        </div>

        <div
          data-tlc-reveal
          className="flex flex-col gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between sm:gap-8"
        >
          <span className="shrink-0 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#A3A3A3]">
            Products
          </span>

          <ul className="flex flex-wrap items-center gap-2.5" role="list">
            {linkedProducts.map((product) => {
              const displayName =
                product.slug === 'ai-agents' ? 'AEGIS & THEO' : product.name;

              return (
                <li key={product.id}>
                  <button
                    type="button"
                    data-cursor="interactive"
                    onClick={() => openProjectModal(product.id)}
                    className="group inline-flex min-h-10 items-center gap-2 rounded-pill border border-white/[0.10] bg-[#141414] px-4 py-1.5 font-body text-sm font-medium text-[#F5F5F0] transition-[background-color,border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#F36631]/55 hover:bg-[#1D1D1D] hover:shadow-[0_8px_20px_rgba(0,0,0,.24)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F36631]"
                  >
                    <span>{displayName}</span>
                    <Icon
                      name="arrow-up-right"
                      size={14}
                      className="text-white/80 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
