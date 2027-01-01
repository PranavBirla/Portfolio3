import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Badge, Button, Icon, MediaFrame, statusToBadgeTone } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { getProjectById, getProjectDisplayNumber } from '@/data/projects';
import { useFocusTrap, usePrefersReducedMotion } from '@/hooks';
import { EASE, gsap } from '@/lib/gsap';
import type { ProjectItem } from '@/types/portfolio';

interface LinkDescriptor {
  label: string;
  href: string;
  primary?: boolean;
}

function collectProjectLinks(project: ProjectItem): LinkDescriptor[] {
  const result: LinkDescriptor[] = [];
  if (project.links.live) {
    result.push({ label: 'Visit Live Product', href: project.links.live, primary: true });
  }
  if (project.links.chromeStore) {
    result.push({
      label: 'Chrome Web Store',
      href: project.links.chromeStore,
      primary: result.length === 0,
    });
  }
  if (project.links.demo) {
    result.push({
      label: 'Watch Demo Video',
      href: project.links.demo,
      primary: result.length === 0,
    });
  }
  if (project.links.githubFrontend) {
    result.push({ label: 'Frontend Source', href: project.links.githubFrontend });
  }
  if (project.links.githubBackend) {
    result.push({ label: 'Backend Source', href: project.links.githubBackend });
  }
  if (project.links.external) {
    result.push({ label: 'External Link', href: project.links.external });
  }
  return result;
}

/**
 * Portaled, accessible editorial project detail overlay.
 * - Desktop: centered editorial dialog sheet (max-width 1040px, internal scroll).
 * - Mobile: true full-screen 100dvh sheet with sticky top header/close bar.
 * - Escape close, Tab focus trap, focus restoration & scroll lock (via OverlayContext).
 */
export function ProjectDetailModal() {
  const { activeProjectId, closeProjectModal } = useOverlay();
  const reducedMotion = usePrefersReducedMotion();

  const [renderedProject, setRenderedProject] = useState<ProjectItem | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const isClosingRef = useRef(false);

  const isOpen = activeProjectId !== null;

  // Mount new project immediately; animate out smoothly before unmounting
  useEffect(() => {
    if (activeProjectId) {
      const found = getProjectById(activeProjectId) ?? null;
      isClosingRef.current = false;
      setRenderedProject(found);
      return;
    }

    if (!renderedProject || isClosingRef.current) {
      return;
    }

    const dialog = dialogRef.current;
    const backdrop = backdropRef.current;

    if (reducedMotion || !dialog || !backdrop) {
      setRenderedProject(null);
      return;
    }

    isClosingRef.current = true;
    const tl = gsap.timeline({
      onComplete: () => {
        isClosingRef.current = false;
        setRenderedProject(null);
      },
    });

    tl.to(dialog, {
      opacity: 0,
      y: 18,
      scale: 0.985,
      duration: 0.22,
      ease: EASE.exit,
    }).to(
      backdrop,
      {
        opacity: 0,
        duration: 0.2,
        ease: EASE.exit,
      },
      '<',
    );

    return () => {
      tl.kill();
    };
  }, [activeProjectId, reducedMotion, renderedProject]);

  // Animate entrance when renderedProject appears
  useEffect(() => {
    if (!isOpen || !renderedProject) {
      return;
    }

    const dialog = dialogRef.current;
    const backdrop = backdropRef.current;
    if (!dialog || !backdrop) {
      return;
    }

    if (reducedMotion) {
      gsap.set([dialog, backdrop], { clearProps: 'transform,opacity' });
      return;
    }

    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const tl = gsap.timeline();

    tl.fromTo(
      backdrop,
      { opacity: 0 },
      { opacity: 1, duration: 0.26, ease: EASE.micro },
    ).fromTo(
      dialog,
      isMobile
        ? { opacity: 0, yPercent: 8 }
        : { opacity: 0, y: 24, scale: 0.98 },
      {
        opacity: 1,
        y: 0,
        yPercent: 0,
        scale: 1,
        duration: 0.38,
        ease: EASE.cinematic,
        clearProps: 'transform',
      },
      '-=0.14',
    );

    return () => {
      tl.kill();
    };
  }, [isOpen, reducedMotion, renderedProject]);

  useFocusTrap(dialogRef, {
    active: isOpen && renderedProject !== null,
    onEscape: closeProjectModal,
    initialFocusRef: closeButtonRef,
    restoreFocus: true,
  });

  if (!renderedProject || typeof document === 'undefined') {
    return null;
  }

  const projectLinks = collectProjectLinks(renderedProject);
  const primaryMedia = renderedProject.media[0];
  const hasCaseStudy = Boolean(renderedProject.problem || renderedProject.solution);
  const hasFeatures = renderedProject.highlights.length > 0;
  const hasTech = renderedProject.technologies.length > 0;

  return createPortal(
    <div
      className="fixed inset-0 z-[var(--z-overlay)] flex items-end justify-center md:items-center md:p-6"
      role="presentation"
    >
      {/* Flat warm dark scrim (no blur on full-screen backdrop for crisp mobile FPS) */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={closeProjectModal}
        className="absolute inset-0 bg-[var(--color-scrim)]"
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        aria-describedby="project-modal-description"
        tabIndex={-1}
        className="relative z-10 flex h-[100dvh] w-full flex-col overflow-hidden bg-bg-primary text-text-primary shadow-modal focus:outline-none md:h-auto md:max-h-[88dvh] md:max-w-[1040px] md:rounded-lg md:border md:border-border-hairline"
      >
        {/* Sticky top header bar */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-border-hairline bg-bg-primary px-5 py-4 sm:px-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="tabular-nums font-mono text-xs font-semibold tracking-[0.08em] text-text-muted">
              {getProjectDisplayNumber(renderedProject)}
            </span>
            <span aria-hidden="true" className="h-3.5 w-px bg-border-strong" />
            <Badge tone={statusToBadgeTone(renderedProject.status)} withDot>
              {renderedProject.statusLabel}
            </Badge>
            <span className="hidden font-body text-xs font-medium uppercase tracking-[0.1em] text-text-muted sm:inline">
              {renderedProject.category}
            </span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            data-cursor="button"
            onClick={closeProjectModal}
            aria-label="Close project details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-pill border border-border-hairline bg-bg-secondary text-text-primary transition-colors hover:border-border-strong hover:bg-surface-subtle"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        {/* Scrollable editorial body */}
        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-7 sm:py-8"
        >
          <div className="flex flex-col gap-8">
            {/* Title + Overview + Links */}
            <div className="flex flex-col gap-5 border-b border-border-hairline pb-7">
              <div className="flex flex-col gap-2">
                <p className="font-body text-xs font-medium uppercase tracking-[0.12em] text-text-muted sm:hidden">
                  {renderedProject.category}
                </p>
                <h2
                  id="project-modal-title"
                  className="font-display-tight text-[clamp(2rem,4.5vw,3.25rem)] font-bold text-text-primary"
                >
                  {renderedProject.name}
                </h2>
              </div>

              <p
                id="project-modal-description"
                className="max-w-3xl font-body text-base leading-relaxed text-text-muted"
              >
                {renderedProject.fullDescription}
              </p>

              {projectLinks.length > 0 ? (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {projectLinks.map((link) => (
                    <Button
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant={link.primary ? 'primary' : 'secondary'}
                      size="md"
                    >
                      {link.label}
                      <Icon name="arrow-up-right" size={16} />
                    </Button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Media Showcase Slot */}
            {primaryMedia ? (
              <div className="flex flex-col gap-2.5">
                <MediaFrame
                  asset={primaryMedia.kind === 'image' ? primaryMedia.asset : primaryMedia.poster}
                  placeholderLabel={primaryMedia.placeholderLabel}
                  placeholderMeta={getProjectDisplayNumber(renderedProject)}
                  placeholderVariant={primaryMedia.kind === 'video' ? 'video' : 'project'}
                  aspectRatio={primaryMedia.placeholderRatio}
                />
                {primaryMedia.caption ? (
                  <p className="font-body text-xs text-text-muted">{primaryMedia.caption}</p>
                ) : null}
              </div>
            ) : null}

            {/* Optional sub-product showcase */}
            {renderedProject.subProducts && renderedProject.subProducts.length > 0 ? (
              <div className="flex flex-col gap-4">
                <h3 className="text-eyebrow">Featured Agents</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {renderedProject.subProducts.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex flex-col gap-2 rounded-md border border-border-hairline bg-bg-secondary p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-lg font-bold tracking-[-0.02em] text-text-primary">
                          {sub.name}
                        </span>
                        <Badge tone={statusToBadgeTone(sub.status)} withDot>
                          Demo
                        </Badge>
                      </div>
                      <p className="font-body text-sm leading-relaxed text-text-muted">
                        {sub.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Problem & Solution */}
            {hasCaseStudy ? (
              <div className="grid gap-6 border-t border-border-hairline pt-7 md:grid-cols-2">
                {renderedProject.problem ? (
                  <div className="flex flex-col gap-2">
                    <h3 className="text-eyebrow">Problem</h3>
                    <p className="font-body text-sm leading-relaxed text-text-muted">
                      {renderedProject.problem}
                    </p>
                  </div>
                ) : null}
                {renderedProject.solution ? (
                  <div className="flex flex-col gap-2">
                    <h3 className="text-eyebrow">Solution</h3>
                    <p className="font-body text-sm leading-relaxed text-text-muted">
                      {renderedProject.solution}
                    </p>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Key Features & Technologies (when populated) */}
            {hasFeatures || hasTech ? (
              <div className="grid gap-6 border-t border-border-hairline pt-7 md:grid-cols-2">
                {hasFeatures ? (
                  <div className="flex flex-col gap-3">
                    <h3 className="text-eyebrow">Key Features</h3>
                    <ul className="flex flex-col gap-2 font-body text-sm text-text-primary" role="list">
                      {renderedProject.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {hasTech ? (
                  <div className="flex flex-col gap-3">
                    <h3 className="text-eyebrow">Technologies</h3>
                    <div className="flex flex-wrap gap-2">
                      {renderedProject.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-pill border border-border-hairline bg-bg-secondary px-3 py-1 font-body text-xs font-medium text-text-primary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
