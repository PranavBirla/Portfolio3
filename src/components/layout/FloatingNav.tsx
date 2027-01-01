import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/ui';
import { navigationItems } from '@/config/navigation';
import { siteConfig } from '@/config/site';
import { useFocusTrap, usePrefersReducedMotion } from '@/hooks';
import type { NavTone } from '@/hooks';
import { cn } from '@/lib/cn';
import { gsap } from '@/lib/gsap';
import { smoothScrollToSection } from '@/lib/smoothScroll';
import type { SectionId } from '@/types/portfolio';

export interface FloatingNavProps {
  activeSection: SectionId;
  tone: NavTone;
}

const navSurfaceStyles: Record<NavTone, string> = {
  light: 'border-border-hairline bg-bg-primary/95 text-text-primary',
  dark: 'border-white/18 bg-[#111820]/95 text-[#F7F7F2]',
  royal: 'border-white/25 bg-royal/95 text-white',
};

const drawerSurfaceStyles: Record<NavTone, string> = {
  light: 'border-border-hairline bg-bg-primary text-text-primary',
  dark: 'border-white/18 bg-[#111820] text-[#F7F7F2]',
  royal: 'border-white/25 bg-royal text-white',
};

/**
 * Minimal floating editorial navigation pill.
 * Provides smooth GSAP-eased navigation to all six sections (#hero via monogram
 * + 5 nav links), active-section indication, and automatic contrast adaptation
 * across light editorial, dark Products (#111820), and Royal Blue TLC (#4169E1).
 */
export function FloatingNav({ activeSection, tone }: FloatingNavProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const desktopNavListRef = useRef<HTMLUListElement>(null);
  const activeIndicatorRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const isOnColor = tone !== 'light';

  useFocusTrap(mobileDrawerRef, {
    active: isMenuOpen,
    onEscape: () => setIsMenuOpen(false),
    restoreFocus: true,
  });

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    const mediaQuery = window.matchMedia('(min-width: 768px)');
    const handleDesktopChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMenuOpen(false);
      }
    };

    mediaQuery.addEventListener('change', handleDesktopChange);
    return () => {
      mediaQuery.removeEventListener('change', handleDesktopChange);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const list = desktopNavListRef.current;
    const indicator = activeIndicatorRef.current;
    if (!list || !indicator) {
      return;
    }

    const activeLink = list.querySelector<HTMLAnchorElement>(
      `[data-nav-item="${activeSection}"]`,
    );

    if (!activeLink) {
      gsap.to(indicator, { opacity: 0, duration: reducedMotion ? 0 : 0.18, ease: 'power2.out' });
      return;
    }

    const listRect = list.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    gsap.to(indicator, {
      x: linkRect.left - listRect.left + linkRect.width * 0.28,
      width: linkRect.width * 0.44,
      opacity: 1,
      duration: reducedMotion ? 0 : 0.28,
      ease: 'power3.out',
    });
  }, [activeSection, reducedMotion]);

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, sectionId: SectionId) => {
    event.preventDefault();
    setIsMenuOpen(false);
    smoothScrollToSection(sectionId, reducedMotion);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-[var(--z-nav)] px-[var(--container-pad-x)] sm:top-5">
      <div className="mx-auto flex w-full max-w-[var(--container-max)] items-center justify-center md:justify-between">
        {/* Desktop / Tablet floating navigation pill */}
        <nav
          aria-label="Primary navigation"
          data-nav-tone={tone}
          className={cn(
            'pointer-events-auto hidden w-full items-center justify-between gap-6 rounded-pill border px-3 py-2 shadow-subtle transition-[background-color,border-color,color] duration-300 ease-out md:flex md:w-auto md:mx-auto',
            navSurfaceStyles[tone],
          )}
        >
          <a
            href="#hero"
            data-cursor="interactive"
            aria-label={`${siteConfig.ownerName} — back to top`}
            aria-current={activeSection === 'hero' ? 'location' : undefined}
            onClick={(event) => handleNavClick(event, 'hero')}
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-pill px-3 font-body text-sm font-bold tracking-[-0.03em] transition-colors duration-200',
              isOnColor ? 'text-white hover:bg-white/14' : 'text-text-primary hover:bg-bg-secondary',
            )}
          >
            <span>PB</span>
            <span
              aria-hidden="true"
              className={cn(
                'h-1.5 w-1.5 rounded-full transition-colors duration-200',
                activeSection === 'hero'
                  ? 'bg-accent'
                  : isOnColor
                    ? 'bg-white/45'
                    : 'bg-border-strong',
              )}
            />
          </a>

          <span
            aria-hidden="true"
            className={cn('h-4 w-px', isOnColor ? 'bg-white/25' : 'bg-border-hairline')}
          />

          <ul ref={desktopNavListRef} className="relative flex items-center gap-1" role="list">
            <span
              ref={activeIndicatorRef}
              aria-hidden="true"
              className="absolute bottom-[3px] left-0 h-[2px] origin-left rounded-full bg-accent opacity-0"
              style={{ width: 0 }}
            />
            {navigationItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    data-nav-item={item.id}
                    data-cursor="interactive"
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => handleNavClick(event, item.id)}
                    className={cn(
                      'relative inline-flex h-9 items-center gap-1.5 rounded-pill px-3.5 font-body text-sm font-medium transition-colors duration-200',
                      isActive
                        ? isOnColor
                          ? 'bg-white/18 font-semibold text-white'
                          : 'bg-bg-secondary font-semibold text-text-primary'
                        : isOnColor
                          ? 'text-white/88 hover:bg-white/12 hover:text-white'
                          : 'text-text-muted hover:bg-bg-secondary/70 hover:text-text-primary',
                    )}
                  >
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-accent shrink-0"
                      />
                    ) : null}
                    <span>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Mobile compact bar + accessible expandable menu */}
        <div
          ref={mobileDrawerRef}
          data-nav-tone={tone}
          className="pointer-events-auto relative w-full max-w-md md:hidden"
        >
          <div
            className={cn(
              'flex items-center justify-between rounded-pill border px-3 py-2 shadow-subtle transition-[background-color,border-color,color] duration-300 ease-out',
              navSurfaceStyles[tone],
            )}
          >
            <a
              href="#hero"
              aria-label={`${siteConfig.ownerName} — back to top`}
              onClick={(event) => handleNavClick(event, 'hero')}
              className={cn(
                'inline-flex min-h-10 items-center gap-2 rounded-pill px-3 font-body text-sm font-bold tracking-[-0.02em]',
                isOnColor ? 'text-white' : 'text-text-primary',
              )}
            >
              <span>PB</span>
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
            </a>

            <span
              className={cn(
                'font-body text-xs font-semibold uppercase tracking-[0.12em]',
                isOnColor ? 'text-white/88' : 'text-text-muted',
              )}
            >
              {activeSection === 'hero'
                ? 'Top'
                : navigationItems.find((item) => item.id === activeSection)?.label ?? ''}
            </span>

            <button
              type="button"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav-menu"
              onClick={() => setIsMenuOpen((open) => !open)}
              className={cn(
                'inline-flex h-10 w-10 items-center justify-center rounded-pill border transition-colors duration-200',
                isOnColor
                  ? 'border-white/25 text-white hover:bg-white/12'
                  : 'border-border-hairline text-text-primary hover:bg-bg-secondary',
              )}
            >
              <Icon name={isMenuOpen ? 'close' : 'menu'} size={18} />
            </button>
          </div>

          {isMenuOpen ? (
            <nav
              id="mobile-nav-menu"
              aria-label="Mobile navigation"
              className={cn(
                'mt-2 overflow-hidden rounded-lg border p-2 shadow-modal transition-[background-color,border-color,color] duration-300 ease-out',
                drawerSurfaceStyles[tone],
              )}
            >
              <ul className="flex flex-col gap-1" role="list">
                <li>
                  <a
                    href="#hero"
                    aria-current={activeSection === 'hero' ? 'location' : undefined}
                    onClick={(event) => handleNavClick(event, 'hero')}
                    className={cn(
                      'flex min-h-11 items-center justify-between rounded-md px-4 font-body text-sm font-medium transition-colors',
                      activeSection === 'hero'
                        ? isOnColor
                          ? 'bg-white/18 font-semibold text-white'
                          : 'bg-bg-secondary font-semibold text-text-primary'
                        : isOnColor
                          ? 'text-white/88 hover:bg-white/12'
                          : 'text-text-muted hover:bg-bg-secondary/70 hover:text-text-primary',
                    )}
                  >
                    <span>Home</span>
                    {activeSection === 'hero' ? (
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                    ) : null}
                  </a>
                </li>
                {navigationItems.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        aria-current={isActive ? 'location' : undefined}
                        onClick={(event) => handleNavClick(event, item.id)}
                        className={cn(
                          'flex min-h-11 items-center justify-between rounded-md px-4 font-body text-sm font-medium transition-colors',
                          isActive
                            ? isOnColor
                              ? 'bg-white/18 font-semibold text-white'
                              : 'bg-bg-secondary font-semibold text-text-primary'
                            : isOnColor
                              ? 'text-white/88 hover:bg-white/12'
                              : 'text-text-muted hover:bg-bg-secondary/70 hover:text-text-primary',
                        )}
                      >
                        <span>{item.label}</span>
                        {isActive ? (
                          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                        ) : null}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ) : null}
        </div>
      </div>
    </header>
  );
}
