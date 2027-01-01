import { useEffect, useRef } from 'react';
import { gsap, MOTION_QUERIES, useGSAP } from '@/lib/gsap';
import type { SectionId } from '@/types/portfolio';

const SECTION_INFO: Record<
  SectionId,
  { index: string; code: string; label: string; accent: 'orange' | 'white' | 'muted' }
> = {
  hero: { index: '01', code: 'SYS.H01', label: 'INTRODUCTION', accent: 'orange' },
  work: { index: '02', code: 'PRD.P02', label: 'PRODUCTS', accent: 'orange' },
  experience: { index: '03', code: 'EXP.X03', label: 'EXPERIENCE', accent: 'white' },
  skills: { index: '04', code: 'TECH.T04', label: 'ARSENAL', accent: 'orange' },
  beyond: { index: '05', code: 'EXT.B05', label: 'BEYOND', accent: 'muted' },
  contact: { index: '06', code: 'MSG.C06', label: 'CLOSING', accent: 'white' },
};

export interface EdgeVisualSystemProps {
  activeSection: SectionId;
  tone: 'light' | 'dark' | 'royal';
}

export function EdgeVisualSystem({ activeSection, tone }: EdgeVisualSystemProps) {
  const systemRef = useRef<HTMLDivElement>(null);
  const leftIndexRef = useRef<HTMLSpanElement>(null);
  const leftCodeRef = useRef<HTMLSpanElement>(null);
  const leftLabelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const index = leftIndexRef.current;
    const code = leftCodeRef.current;
    const label = leftLabelRef.current;
    if (!index || !code || !label) {
      return;
    }

    const info = SECTION_INFO[activeSection];
    gsap
      .timeline()
      .to([index, code, label], {
        opacity: 0,
        y: -4,
        duration: 0.12,
        stagger: 0.025,
        ease: 'power2.in',
      })
      .set([index, code, label], {
        textContent: null,
        y: 4,
      })
      .set(index, { textContent: info.index })
      .set(code, { textContent: info.code })
      .set(label, { textContent: info.label })
      .to([index, code, label], {
        opacity: 1,
        y: 0,
        duration: 0.24,
        stagger: 0.035,
        ease: 'power2.out',
      });
  }, [activeSection]);

  useGSAP(
    () => {
      const system = systemRef.current;
      if (!system) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERIES.reducedMotion, () => {
        gsap.set(
          '[data-edge-parallax], [data-edge-rotate], [data-edge-marker]',
          { clearProps: 'transform,opacity' },
        );
      });

      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 1024px)', () => {
        const slow = system.querySelector<HTMLElement>('[data-edge-parallax="slow"]');
        const fast = system.querySelector<HTMLElement>('[data-edge-parallax="fast"]');
        const right = system.querySelector<HTMLElement>('[data-edge-parallax="right"]');
        const rotating = system.querySelector<HTMLElement>('[data-edge-rotate]');

        if (slow) {
          gsap.to(slow, {
            y: -34,
            ease: 'none',
            scrollTrigger: {
              trigger: document.body,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1.1,
            },
          });
        }

        if (fast) {
          gsap.to(fast, {
            y: 72,
            ease: 'none',
            scrollTrigger: {
              trigger: document.body,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1.4,
            },
          });
        }

        if (right) {
          gsap.to(right, {
            y: -56,
            ease: 'none',
            scrollTrigger: {
              trigger: document.body,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1.25,
            },
          });
        }

        if (rotating) {
          gsap.to(rotating, {
            rotate: 180,
            ease: 'none',
            scrollTrigger: {
              trigger: document.body,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1,
            },
          });
        }

        system.querySelectorAll<HTMLElement>('[data-edge-marker]').forEach((marker, index) => {
          gsap.to(marker, {
            y: index % 2 === 0 ? -18 : 24,
            opacity: index % 2 === 0 ? 0.46 : 0.68,
            ease: 'none',
            scrollTrigger: {
              trigger: document.body,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1 + index * 0.12,
            },
          });
        });
      });
    },
    { scope: systemRef },
  );

  const info = SECTION_INFO[activeSection];
  const toneClass =
    tone === 'royal'
      ? 'text-white/55'
      : tone === 'dark'
        ? 'text-[#F7F4EC]/52'
        : 'text-text-muted/75';

  return (
    <div
      ref={systemRef}
      aria-hidden="true"
      data-edge-tone={tone}
      data-edge-section={activeSection}
      className="pointer-events-none fixed inset-0 z-[80] hidden overflow-hidden lg:block"
    >
      <div
        data-edge-parallax="slow"
        className={`absolute left-[clamp(10px,1.15vw,20px)] top-[31vh] will-change-transform ${toneClass}`}
      >
        <div className="flex items-center gap-2">
          <span className="h-px w-5 bg-current opacity-45" />
          <span ref={leftIndexRef} className="tabular-nums font-mono text-[0.58rem] font-semibold tracking-[0.14em]">
            {info.index}
          </span>
        </div>
        <div className="mt-3 flex h-[118px] flex-col items-center">
          <span className="h-5 w-px bg-current opacity-30" />
          <span className="mt-2 h-1.5 w-1.5 rounded-full border border-current" />
          <span className="mt-2 h-[76px] w-px bg-current opacity-20" />
        </div>
        <span
          ref={leftLabelRef}
          className="mt-1 block origin-top-left -rotate-90 font-mono text-[0.54rem] font-semibold tracking-[0.18em]"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          {info.label}
        </span>
      </div>

      <div
        data-edge-parallax="fast"
        className={`absolute bottom-[18vh] left-[clamp(12px,1.2vw,22px)] will-change-transform ${toneClass}`}
      >
        <span ref={leftCodeRef} className="tabular-nums font-mono text-[0.48rem] font-semibold tracking-[0.12em]">
          {info.code}
        </span>
        <div className="mt-2 flex items-center gap-1.5">
          {[0, 1, 2, 3].map((mark) => (
            <span
              key={mark}
              data-edge-marker
              className={`h-1.5 w-px ${mark === 1 ? 'bg-accent' : 'bg-current'} opacity-60`}
            />
          ))}
        </div>
      </div>

      <div
        data-edge-parallax="right"
        className={`absolute right-[clamp(10px,1.25vw,22px)] top-[23vh] h-[54vh] w-[46px] will-change-transform ${toneClass}`}
      >
        <svg
          viewBox="0 0 46 270"
          className="absolute inset-0 h-full w-full overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          <path d="M23 8V43" stroke="currentColor" strokeWidth="0.7" opacity="0.32" />
          <circle cx="23" cy="51" r="3" stroke="currentColor" strokeWidth="0.7" opacity="0.52" />
          <path d="M23 59V102" stroke="currentColor" strokeWidth="0.7" opacity="0.22" />
          <rect
            data-edge-rotate
            x="7"
            y="112"
            width="32"
            height="32"
            rx="1"
            stroke="currentColor"
            strokeWidth="0.8"
            opacity="0.5"
            style={{ transformOrigin: '23px 128px' }}
          />
          <path d="M23 153V196" stroke="currentColor" strokeWidth="0.7" opacity="0.22" />
          <circle cx="23" cy="204" r="8" stroke="currentColor" strokeWidth="0.7" opacity="0.38" />
          <path d="M15 204H31M23 196V212" stroke="currentColor" strokeWidth="0.7" opacity="0.38" />
          <path d="M23 212V262" stroke="currentColor" strokeWidth="0.7" opacity="0.32" />
        </svg>

        <span
          data-edge-marker
          className="absolute right-0 top-[38%] h-1.5 w-1.5 rounded-full border border-accent"
        />
        <span
          data-edge-marker
          className="absolute left-0 top-[68%] h-px w-4 bg-current opacity-45"
        />
      </div>
    </div>
  );
}
