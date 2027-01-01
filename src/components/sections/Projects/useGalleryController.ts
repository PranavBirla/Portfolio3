import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap';
import { scrollToY } from '@/lib/smoothScroll';

const DRAG_CLICK_THRESHOLD_PX = 6;
const WHEEL_IDLE_SETTLE_MS = 240;
const DRAG_VELOCITY_EMA = 0.35;
const MAX_FLICK_STEPS = 0.55;

type InteractionMode = 'IDLE' | 'SCROLL' | 'DRAG' | 'PROGRAMMATIC' | 'SETTLING';

export interface GalleryGeometry {
  cardWidth: number;
  stepX: number;
  perspective: number;
}

function computeGeometry(viewportWidth: number): GalleryGeometry {
  if (viewportWidth < 1100) return { cardWidth: 330, stepX: 300, perspective: 1180 };
  if (viewportWidth < 1400) return { cardWidth: 400, stepX: 375, perspective: 1380 };
  return { cardWidth: 450, stepX: 430, perspective: 1520 };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export interface UseGalleryControllerOptions {
  count: number;
  enabled: boolean;
  isLocked: boolean;
  reducedMotion: boolean;
  pinContainerRef: RefObject<HTMLElement | null>;
  cardRefs: RefObject<Array<HTMLDivElement | null>>;
  onOpenActiveProject: (index: number) => void;
}

export interface GalleryController {
  activeIndex: number;
  isDragging: boolean;
  geometry: GalleryGeometry;
  goToIndex: (nextIndex: number) => void;
  goPrev: () => void;
  goNext: () => void;
  handleCardClick: (index: number) => void;
  pointerHandlers: {
    onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => void;
    onPointerCancel: (event: React.PointerEvent<HTMLDivElement>) => void;
    onLostPointerCapture: () => void;
  };
}

export function useGalleryController({
  count,
  enabled,
  isLocked,
  reducedMotion,
  pinContainerRef,
  cardRefs,
  onOpenActiveProject,
}: UseGalleryControllerOptions): GalleryController {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [geometry, setGeometry] = useState<GalleryGeometry>(() =>
    computeGeometry(typeof window !== 'undefined' ? window.innerWidth : 1440),
  );

  const modeRef = useRef<InteractionMode>('IDLE');
  const interactionIdRef = useRef(0);
  const progressRef = useRef(0);
  const targetIndexRef = useRef(0);
  const geometryRef = useRef(geometry);
  geometryRef.current = geometry;
  const isLockedRef = useRef(isLocked);
  isLockedRef.current = isLocked;
  const reducedMotionRef = useRef(reducedMotion);
  reducedMotionRef.current = reducedMotion;
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const progressProxyRef = useRef({ value: 0 });
  const settleTimerRef = useRef<number | null>(null);
  const suppressNextClickRef = useRef(false);
  const dragRef = useRef({
    pointerId: null as number | null,
    startX: 0,
    startProgress: 0,
    lastX: 0,
    lastTime: 0,
    velocityStepsPerSec: 0,
    movedBeyondClick: false,
  });

  const applyCardLayout = useCallback((progress: number) => {
    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      const delta = index - progress;
      const absDelta = Math.abs(delta);
      const spacingFactor = 1 - Math.min(absDelta, 2.6) * 0.055;
      const x = delta * geometryRef.current.stepX * spacingFactor;
      const z = -absDelta * 96;
      const rotateY = clamp(-delta * 16, -26, 26);
      const scale = Math.max(0.62, 1 - absDelta * 0.16);
      let opacity = absDelta <= 1
        ? 1 - absDelta * 0.22
        : absDelta <= 2
          ? 0.78 - (absDelta - 1) * 0.42
          : Math.max(0, 0.36 * (1 - (absDelta - 2) / 0.65));
      const visible = absDelta < 2.7;
      card.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x.toFixed(2)}px, 0, ${z.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      card.style.opacity = opacity.toFixed(3);
      card.style.zIndex = String(Math.round(100 - absDelta * 20));
      card.style.visibility = visible ? 'visible' : 'hidden';
      card.style.pointerEvents = absDelta < 1.6 ? 'auto' : 'none';
    });
  }, [cardRefs]);

  const cancelInFlight = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    gsap.killTweensOf(progressProxyRef.current);
  }, []);

  const syncActiveState = useCallback((index: number) => {
    setActiveIndex((previous) => previous === index ? previous : index);
  }, []);

  const clampIndex = useCallback((index: number) =>
    Math.max(0, Math.min(count - 1, index)), [count]);

  const scrollYForIndex = useCallback((index: number): number | null => {
    const trigger = scrollTriggerRef.current;
    if (!trigger || count <= 1) return null;
    return trigger.start + (index / (count - 1)) * (trigger.end - trigger.start);
  }, [count]);

  const animateToIndex = useCallback((rawIndex: number, mode: 'PROGRAMMATIC' | 'SETTLING', durationSec?: number) => {
    const targetIndex = clampIndex(rawIndex);
    const token = ++interactionIdRef.current;
    cancelInFlight();
    modeRef.current = mode;
    targetIndexRef.current = targetIndex;
    syncActiveState(targetIndex);
    const targetScrollY = scrollYForIndex(targetIndex);

    if (reducedMotionRef.current) {
      progressRef.current = targetIndex;
      progressProxyRef.current.value = targetIndex;
      applyCardLayout(targetIndex);
      if (targetScrollY !== null) scrollToY(targetScrollY, { immediate: true });
      modeRef.current = 'IDLE';
      return;
    }

    const distance = Math.max(1, Math.abs(targetIndex - progressRef.current));
    const duration = durationSec ?? Math.min(0.72, 0.44 + distance * 0.08);
    progressProxyRef.current.value = progressRef.current;
    gsap.to(progressProxyRef.current, {
      value: targetIndex,
      duration,
      ease: 'power3.out',
      overwrite: 'auto',
      onUpdate: () => {
        if (interactionIdRef.current !== token) return;
        progressRef.current = progressProxyRef.current.value;
        applyCardLayout(progressRef.current);
      },
      onComplete: () => {
        if (interactionIdRef.current !== token) return;
        progressRef.current = targetIndex;
        applyCardLayout(targetIndex);
        modeRef.current = 'IDLE';
      },
    });
    if (targetScrollY !== null && Math.abs(window.scrollY - targetScrollY) > 1.5) {
      scrollToY(targetScrollY, { duration });
    }
  }, [applyCardLayout, cancelInFlight, clampIndex, scrollYForIndex, syncActiveState]);

  const goToIndex = useCallback((index: number) => {
    if (!isLockedRef.current) animateToIndex(index, 'PROGRAMMATIC');
  }, [animateToIndex]);
  const goPrev = useCallback(() => goToIndex(clampIndex(targetIndexRef.current - 1)), [clampIndex, goToIndex]);
  const goNext = useCallback(() => goToIndex(clampIndex(targetIndexRef.current + 1)), [clampIndex, goToIndex]);

  const handleCardClick = useCallback((index: number) => {
    if (isLockedRef.current || suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    if (index !== targetIndexRef.current) goToIndex(index);
    else onOpenActiveProject(index);
  }, [goToIndex, onOpenActiveProject]);

  useEffect(() => {
    if (!enabled) return;
    const handleResize = () => {
      geometryRef.current = computeGeometry(window.innerWidth);
      setGeometry(geometryRef.current);
      applyCardLayout(progressRef.current);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    applyCardLayout(progressRef.current);
    return () => window.removeEventListener('resize', handleResize);
  }, [applyCardLayout, enabled]);

  useGSAP(() => {
    if (!enabled) {
      scrollTriggerRef.current = null;
      return;
    }
    const container = pinContainerRef.current;
    if (!container) return;
    const maxProgress = count - 1;
    const scheduleIdleSnap = (token: number) => {
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = window.setTimeout(() => {
        settleTimerRef.current = null;
        if (interactionIdRef.current !== token) return;
        if (modeRef.current !== 'SCROLL' && modeRef.current !== 'IDLE') return;
        const nearest = clampIndex(Math.round(progressRef.current));
        if (Math.abs(progressRef.current - nearest) > 0.03) animateToIndex(nearest, 'SETTLING', 0.48);
        else modeRef.current = 'IDLE';
      }, WHEEL_IDLE_SETTLE_MS);
    };
    const trigger = ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: () => `+=${Math.round(window.innerHeight * 1.5)}`,
      pin: true,
      pinSpacing: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        if (isLockedRef.current || modeRef.current === 'DRAG' || modeRef.current === 'PROGRAMMATIC' || modeRef.current === 'SETTLING') return;
        modeRef.current = 'SCROLL';
        const token = ++interactionIdRef.current;
        const nextProgress = self.progress * maxProgress;
        progressRef.current = nextProgress;
        progressProxyRef.current.value = nextProgress;
        applyCardLayout(nextProgress);
        const nearest = clampIndex(Math.round(nextProgress));
        targetIndexRef.current = nearest;
        syncActiveState(nearest);
        if (!reducedMotionRef.current && self.progress > 0.01 && self.progress < 0.99) scheduleIdleSnap(token);
      },
    });
    scrollTriggerRef.current = trigger;
    const reclaim = () => {
      if (!isLockedRef.current && (modeRef.current === 'PROGRAMMATIC' || modeRef.current === 'SETTLING')) {
        interactionIdRef.current += 1;
        cancelInFlight();
        modeRef.current = 'SCROLL';
      }
    };
    window.addEventListener('wheel', reclaim, { passive: true });
    return () => {
      window.removeEventListener('wheel', reclaim);
      cancelInFlight();
      trigger.kill();
      scrollTriggerRef.current = null;
    };
  }, { scope: pinContainerRef, dependencies: [enabled, count] });

  const finishDrag = useCallback((releaseTarget?: EventTarget | null, pointerId?: number | null) => {
    const drag = dragRef.current;
    if (drag.pointerId === null) return;
    if (releaseTarget instanceof HTMLElement && typeof pointerId === 'number' && releaseTarget.hasPointerCapture(pointerId)) {
      releaseTarget.releasePointerCapture(pointerId);
    }
    const wasDrag = drag.movedBeyondClick;
    const momentumOffset = clamp(drag.velocityStepsPerSec * 0.16, -MAX_FLICK_STEPS, MAX_FLICK_STEPS);
    drag.pointerId = null;
    setIsDragging(false);
    if (!wasDrag) {
      modeRef.current = 'IDLE';
      return;
    }
    suppressNextClickRef.current = true;
    window.setTimeout(() => { suppressNextClickRef.current = false; }, 60);
    const nearest = clampIndex(Math.round(progressRef.current + momentumOffset));
    animateToIndex(nearest, 'SETTLING', 0.54);
  }, [animateToIndex, clampIndex]);

  const onPointerDown = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || isLockedRef.current || event.button !== 0) return;
    interactionIdRef.current += 1;
    cancelInFlight();
    modeRef.current = 'DRAG';
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startProgress: progressRef.current,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocityStepsPerSec: 0,
      movedBeyondClick: false,
    };
  }, [cancelInFlight, enabled]);

  const onPointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag.pointerId !== event.pointerId || isLockedRef.current) return;
    const totalDelta = event.clientX - drag.startX;
    if (!drag.movedBeyondClick && Math.abs(totalDelta) > DRAG_CLICK_THRESHOLD_PX) {
      drag.movedBeyondClick = true;
      setIsDragging(true);
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (!drag.movedBeyondClick) return;
    const stepPx = Math.max(geometryRef.current.stepX * 0.9, 240);
    const rawProgress = drag.startProgress - totalDelta / stepPx;
    const maxProgress = count - 1;
    const nextProgress = rawProgress < 0
      ? rawProgress * 0.25
      : rawProgress > maxProgress
        ? maxProgress + (rawProgress - maxProgress) * 0.25
        : rawProgress;
    const now = performance.now();
    const dt = Math.max(now - drag.lastTime, 8);
    const instantVelocity = (-(event.clientX - drag.lastX) / stepPx / dt) * 1000;
    drag.velocityStepsPerSec = drag.velocityStepsPerSec * (1 - DRAG_VELOCITY_EMA) + instantVelocity * DRAG_VELOCITY_EMA;
    drag.lastX = event.clientX;
    drag.lastTime = now;
    progressRef.current = nextProgress;
    progressProxyRef.current.value = nextProgress;
    applyCardLayout(nextProgress);
    const nearest = clampIndex(Math.round(nextProgress));
    targetIndexRef.current = nearest;
    syncActiveState(nearest);
  }, [applyCardLayout, clampIndex, count, syncActiveState]);

  useEffect(() => {
    if (isLocked) {
      interactionIdRef.current += 1;
      cancelInFlight();
      setIsDragging(false);
      dragRef.current.pointerId = null;
      modeRef.current = 'IDLE';
    }
  }, [cancelInFlight, isLocked]);

  return {
    activeIndex,
    isDragging,
    geometry,
    goToIndex,
    goPrev,
    goNext,
    handleCardClick,
    pointerHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (event) => finishDrag(event.currentTarget, event.pointerId),
      onPointerCancel: (event) => finishDrag(event.currentTarget, event.pointerId),
      onLostPointerCapture: () => finishDrag(),
    },
  };
}
