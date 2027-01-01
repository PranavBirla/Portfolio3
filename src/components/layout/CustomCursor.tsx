import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useIsFinePointer, usePrefersReducedMotion } from '@/hooks';
import { EASE, gsap } from '@/lib/gsap';
import type { CursorState } from '@/types/portfolio';
import type { SectionId } from '@/types/portfolio';

const SECTION_CURSOR_COLORS: Record<SectionId, { rgba: string; hex: string }> = {
  hero: { rgba: 'rgba(247,244,236,0.34)', hex: '#F7F4EC' },
  work: { rgba: 'rgba(243,102,49,0.38)', hex: '#F36631' },
  experience: { rgba: 'rgba(220,210,196,0.34)', hex: '#DCD2C4' },
  skills: { rgba: 'rgba(210,138,104,0.34)', hex: '#D28A68' },
  beyond: { rgba: 'rgba(224,205,173,0.34)', hex: '#E0CDAD' },
  contact: { rgba: 'rgba(207,154,145,0.34)', hex: '#CF9A91' },
};

function resolveCursorTarget(target: EventTarget | null, activeSection: SectionId): {
  state: CursorState;
  label: string;
  onDark: boolean;
} {
  if (!(target instanceof Element)) {
    return { state: 'default', label: '', onDark: false };
  }

  const onDark = Boolean(
    activeSection === 'work' ||
      activeSection === 'contact' ||
      target.closest('[data-nav-theme="dark"], [data-nav-theme="royal"]'),
  );
  const cursorNode = target.closest<HTMLElement>('[data-cursor]');

  if (!cursorNode) {
    return { state: 'default', label: '', onDark };
  }

  const rawState = cursorNode.dataset.cursor;
  const label = cursorNode.dataset.cursorLabel?.trim().toUpperCase() ?? '';

  if (
    rawState === 'button' ||
    rawState === 'interactive' ||
    rawState === 'project'
  ) {
    return { state: rawState, label, onDark };
  }

  return { state: 'default', label: '', onDark };
}

/**
 * Desktop fine-pointer follower ring that preserves the native OS cursor.
 * - Zero React re-renders during pointermove (GSAP quickTo).
 * - Smoothly dissolves (scale -> 0.3, opacity -> 0) over buttons so native
 *   hover/press states remain unobstructed, and restores smoothly on leave.
 * - Adapts border contrast over dark/royal regions ([data-nav-theme="dark" | "royal"]).
 * - Never mounts on touch devices or when prefers-reduced-motion is active.
 */
export interface CustomCursorProps {
  activeSection: SectionId;
}

export function CustomCursor({ activeSection }: CustomCursorProps) {
  const isFinePointer = useIsFinePointer();
  const reducedMotion = usePrefersReducedMotion();
  const ringRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const enabled = isFinePointer && !reducedMotion;

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const ring = ringRef.current;
    const trail = trailRef.current;
    const labelEl = labelRef.current;
    if (!ring || !trail || !labelEl) {
      return;
    }

    let hasEntered = false;
    let activeState: CursorState = 'default';
    let activeLabel = '';
    let activeOnDark = false;

    const quickX = gsap.quickTo(ring, 'x', { duration: 0.16, ease: EASE.micro });
    const quickY = gsap.quickTo(ring, 'y', { duration: 0.16, ease: EASE.micro });
    const quickTrailX = gsap.quickTo(trail, 'x', { duration: 0.34, ease: EASE.micro });
    const quickTrailY = gsap.quickTo(trail, 'y', { duration: 0.34, ease: EASE.micro });

    const applyVisualState = (nextState: CursorState, nextLabel: string, nextOnDark: boolean) => {
      activeState = nextState;
      activeLabel = nextLabel;
      activeOnDark = nextOnDark;
      const isTheLastCommit = activeSection === 'experience' && nextOnDark;
      const sectionDiffuse = isTheLastCommit
        ? 'rgba(247,247,242,0.28)'
        : SECTION_CURSOR_COLORS[activeSection].rgba;

      const hasBadge = nextState === 'project' && nextLabel.length > 0;
      labelEl.textContent = hasBadge ? nextLabel : '';

      if (nextState === 'button') {
        // Approved dissolve interaction over buttons — native cursor & button remain clear
        gsap.to(ring, {
          scale: 0.3,
          opacity: 0,
          duration: 0.2,
          ease: EASE.micro,
          overwrite: 'auto',
        });
        gsap.to(trail, { opacity: 0, scale: 0.7, duration: 0.16, overwrite: 'auto' });
        return;
      }

      if (hasBadge) {
        gsap.to(ring, {
          width: 60,
          height: 60,
          scale: 1,
          opacity: hasEntered ? 1 : 0,
          backgroundColor: 'rgba(243, 102, 49, 0.18)',
          borderColor: 'rgba(243, 102, 49, 0.72)',
          boxShadow: '0 8px 28px rgba(243,102,49,0.12), inset 0 0 18px rgba(247,244,236,0.10)',
          backdropFilter: 'blur(4px)',
          duration: 0.24,
          ease: EASE.editorial,
          overwrite: 'auto',
        });
        gsap.to(labelEl, {
          opacity: 1,
          duration: 0.18,
          ease: EASE.micro,
          overwrite: 'auto',
        });
        gsap.to(trail, { opacity: 0.16, scale: 1.12, duration: 0.2, overwrite: 'auto' });
        return;
      }

      const targetSize = nextState === 'interactive' ? 44 : 32;
      const borderColor =
        nextState === 'interactive'
          ? 'rgba(243, 102, 49, 0.82)'
          : sectionDiffuse;

      gsap.to(labelEl, {
        opacity: 0,
        duration: 0.12,
        ease: EASE.micro,
        overwrite: 'auto',
      });

      gsap.to(ring, {
        width: targetSize,
        height: targetSize,
        scale: 1,
        opacity: hasEntered ? 1 : 0,
        backgroundColor: sectionDiffuse,
        borderColor,
        boxShadow: `0 6px 22px ${sectionDiffuse}, inset 0 0 10px rgba(247,244,236,0.05)`,
        backdropFilter: 'blur(3px)',
        duration: 0.22,
        ease: EASE.editorial,
        overwrite: 'auto',
      });
      gsap.to(trail, {
        opacity: hasEntered ? 0.12 : 0,
        scale: nextState === 'interactive' ? 1.08 : 1,
        duration: 0.24,
        ease: EASE.editorial,
        overwrite: 'auto',
      });
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
        return;
      }

      if (!hasEntered) {
        hasEntered = true;
        gsap.set(ring, { x: event.clientX, y: event.clientY });
        gsap.set(trail, { x: event.clientX, y: event.clientY });
        applyVisualState(activeState, activeLabel, activeOnDark);
      } else {
        quickX(event.clientX);
        quickY(event.clientY);
        quickTrailX(event.clientX);
        quickTrailY(event.clientY);
      }

      const next = resolveCursorTarget(event.target, activeSection);
      if (
        next.state !== activeState ||
        next.label !== activeLabel ||
        next.onDark !== activeOnDark
      ) {
        applyVisualState(next.state, next.label, next.onDark);
      }
    };

    const handlePointerLeaveWindow = () => {
      hasEntered = false;
      gsap.to(ring, {
        opacity: 0,
        scale: 0.85,
        duration: 0.18,
        ease: EASE.micro,
        overwrite: 'auto',
      });
      gsap.to(trail, {
        opacity: 0,
        scale: 0.8,
        duration: 0.18,
        overwrite: 'auto',
      });
    };

    const handlePointerDown = () => {
      if (!hasEntered || activeState === 'button') {
        return;
      }
      gsap.to(ring, {
        scale: 0.88,
        duration: 0.12,
        ease: EASE.micro,
        overwrite: 'auto',
      });
    };

    const handlePointerUp = () => {
      if (!hasEntered || activeState === 'button') {
        return;
      }
      gsap.to(ring, {
        scale: 1,
        duration: 0.18,
        ease: EASE.editorial,
        overwrite: 'auto',
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeaveWindow);
    window.addEventListener('blur', handlePointerLeaveWindow);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('mouseleave', handlePointerLeaveWindow);
      window.removeEventListener('blur', handlePointerLeaveWindow);
      gsap.killTweensOf([ring, trail, labelEl]);
    };
  }, [enabled, activeSection]);

  if (!enabled || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <>
      <div
        ref={trailRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[calc(var(--z-cursor)-1)] h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 will-change-transform"
        style={{
          opacity: 0,
          background: 'radial-gradient(circle, rgba(247,244,236,0.10), rgba(243,102,49,0.04) 48%, transparent 72%)',
          filter: 'blur(3px)',
        }}
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[var(--z-cursor)] flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border will-change-transform"
        style={{
          opacity: 0,
          borderColor: 'rgba(25, 27, 22, 0.38)',
          background:
            'radial-gradient(circle at 38% 32%, rgba(255,255,255,0.22), rgba(247,244,236,0.08) 42%, rgba(243,102,49,0.08) 72%, transparent 100%)',
          backdropFilter: 'blur(3px)',
        }}
      >
        <span
          ref={labelRef}
          className="font-mono text-[0.6rem] font-bold tracking-[0.1em] text-[#191B16] opacity-0 select-none"
        />
      </div>
    </>,
    document.body,
  );
}
