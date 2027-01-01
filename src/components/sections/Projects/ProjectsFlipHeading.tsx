import { useRef } from 'react';
import { EASE, gsap, MOTION_QUERIES, useGSAP } from '@/lib/gsap';

const RED_REST_SHADOW =
  '0 0 4px rgba(255,32,32,0.72), 0 0 12px rgba(255,32,32,0.48), 0 0 24px rgba(255,32,32,0.28), 0 0 38px rgba(255,32,32,0.12)';
const RED_TRANSITION_SHADOW =
  '0 0 5px rgba(255,32,32,0.88), 0 0 16px rgba(255,32,32,0.62), 0 0 30px rgba(255,32,32,0.38), 0 0 48px rgba(255,32,32,0.16)';
const ORANGE_REST_SHADOW =
  '0 0 4px rgba(243,102,49,0.68), 0 0 12px rgba(243,102,49,0.42), 0 0 24px rgba(243,102,49,0.22), 0 0 36px rgba(243,102,49,0.10)';
const ORANGE_TRANSITION_SHADOW =
  '0 0 5px rgba(243,102,49,0.82), 0 0 16px rgba(243,102,49,0.54), 0 0 30px rgba(243,102,49,0.32), 0 0 44px rgba(243,102,49,0.14)';
const DOT_REST_SHADOW =
  '0 0 4px rgba(243,102,49,0.82), 0 0 10px rgba(243,102,49,0.58), 0 0 20px rgba(243,102,49,0.32), 0 0 32px rgba(243,102,49,0.14)';
const DOT_TRANSITION_SHADOW =
  '0 0 5px rgba(243,102,49,0.96), 0 0 14px rgba(243,102,49,0.72), 0 0 28px rgba(243,102,49,0.42), 0 0 44px rgba(243,102,49,0.18)';

/**
 * One-shot 3D typography transformation: PRO + JECTS -> PRODUCTS.
 *
 * Uses an inline-grid overlapping slot (grid-area: 1 / 1) so "PRO" never shifts
 * horizontally during the flip (zero CLS). Triggers once when entering view and
 * respects prefers-reduced-motion.
 */
export function ProjectsFlipHeading() {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) {
        return;
      }

      const jects = container.querySelector<HTMLElement>('[data-flip="jects"]');
      const ducts = container.querySelector<HTMLElement>('[data-flip="ducts"]');
      const accentDot = container.querySelector<HTMLElement>('[data-flip="dot"]');

      if (!jects || !ducts) {
        return;
      }

      const mm = gsap.matchMedia();

      // Reduced motion: display final "PRODUCTS" directly with zero 3D flip
      mm.add(MOTION_QUERIES.reducedMotion, () => {
        gsap.set(jects, { opacity: 0, rotateX: 90, visibility: 'hidden' });
        gsap.set(ducts, {
          opacity: 1,
          rotateX: 0,
          visibility: 'visible',
          textShadow: ORANGE_REST_SHADOW,
        });
        if (accentDot) {
          gsap.set(accentDot, {
            opacity: 1,
            scale: 1,
            boxShadow: DOT_REST_SHADOW,
          });
        }
      });

      // Full motion: one-shot controlled 3D flip on scroll entry
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set(jects, {
          opacity: 1,
          rotateX: 0,
          visibility: 'visible',
          transformOrigin: '50% 50% -0.35em',
          textShadow: RED_REST_SHADOW,
        });
        gsap.set(ducts, {
          opacity: 0,
          rotateX: -90,
          visibility: 'visible',
          transformOrigin: '50% 50% -0.35em',
          textShadow: ORANGE_REST_SHADOW,
        });
        if (accentDot) {
          gsap.set(accentDot, {
            opacity: 0,
            scale: 0.4,
            boxShadow: DOT_TRANSITION_SHADOW,
          });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            // Wait until the heading is genuinely inside the viewport before the 720ms hold starts
            start: 'top 68%',
            once: true,
          },
        });

        // 1. Hold complete "PROJECTS" clearly (~720ms)
        tl.to({}, { duration: 0.72 })
          // 2. Flip "JECTS" out with noticeable 3D barrel rotation (~520ms)
          .to(jects, {
            rotateX: 92,
            yPercent: -12,
            opacity: 0,
            duration: 0.52,
            ease: 'power2.in',
            textShadow: RED_TRANSITION_SHADOW,
          })
          .set(jects, { textShadow: RED_REST_SHADOW }, '-=0.18')
          // 3. Reveal "DUCTS" rotating into place (~660ms, subtle overlap for continuity)
          .fromTo(
            ducts,
            {
              rotateX: -92,
              yPercent: 14,
              opacity: 0,
              textShadow: ORANGE_TRANSITION_SHADOW,
            },
            {
              rotateX: 0,
              yPercent: 0,
              opacity: 1,
              textShadow: ORANGE_REST_SHADOW,
              duration: 0.66,
              ease: EASE.cinematic,
            },
            '-=0.18',
          )
          // 4. Brief hold on the completed "PRODUCTS" heading (~240ms)
          .to({}, { duration: 0.24 });

        // 5. Final signature beat: reveal TLC Orange terminal accent (~380ms -> total ~2.34s)
        if (accentDot) {
          tl.to(accentDot, {
            opacity: 1,
            scale: 1,
            boxShadow: DOT_TRANSITION_SHADOW,
            duration: 0.38,
            ease: 'back.out(1.7)',
          }).to(accentDot, {
            boxShadow: DOT_REST_SHADOW,
            duration: 0.22,
            ease: 'power2.out',
          }, '-=0.08');
        }
      });
    },
    { scope: containerRef },
  );

  return (
    <div ref={containerRef} className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="tabular-nums font-mono text-xs font-semibold tracking-[0.08em] text-text-muted">
          02
        </span>
        <span aria-hidden="true" className="h-px w-8 bg-border-strong" />
        <span className="text-eyebrow">Selected Work</span>
      </div>

      <h2
        id="work-heading"
        aria-label="Projects to Products"
        className="font-display-tight flex items-baseline text-[clamp(2.35rem,6.4vw,5.25rem)] font-bold uppercase tracking-[-0.025em] text-text-primary"
      >
        <span aria-hidden="true" className="text-[#F7F4EC] drop-shadow-[0_0_10px_rgba(247,244,236,0.12)]">PRO</span>
        <span
          aria-hidden="true"
          className="perspective-text inline-grid align-baseline"
        >
          <span
            data-flip="jects"
            className="preserve-3d backface-hidden col-start-1 row-start-1 inline-block text-[#FF2020] will-change-transform"
            style={{ textShadow: RED_REST_SHADOW }}
          >
            JECTS
          </span>
          <span
            data-flip="ducts"
            className="preserve-3d backface-hidden col-start-1 row-start-1 inline-block text-[#F36631] will-change-transform"
            style={{ textShadow: ORANGE_REST_SHADOW }}
          >
            DUCTS
          </span>
        </span>
        <span
          aria-hidden="true"
          data-flip="dot"
          className="ml-1.5 inline-block h-[0.18em] w-[0.18em] rounded-full bg-accent align-baseline will-change-transform"
          style={{ boxShadow: DOT_REST_SHADOW }}
        />
      </h2>
    </div>
  );
}
