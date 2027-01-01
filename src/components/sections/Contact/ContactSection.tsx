import { useRef } from 'react';
import { socialLinks } from '@/config/socials';
import { EASE, gsap, MOTION_QUERIES, useGSAP } from '@/lib/gsap';
import { ContactForm } from './ContactForm';

function SocialBrandIcon({ id }: { id: 'github' | 'linkedin' | 'instagram' }) {
  if (id === 'github') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-[20px] w-[20px] fill-current sm:h-[22px] sm:w-[22px]"
      >
        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.866-.013-1.699-2.782.604-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.091-.646.349-1.087.635-1.338-2.22-.252-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 7.157c.85.004 1.705.115 2.503.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.337-.012 2.415-.012 2.744 0 .267.18.578.688.48A10.02 10.02 0 0 0 22 12c0-5.523-4.477-10-10-10Z" />
      </svg>
    );
  }

  if (id === 'linkedin') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-[20px] w-[20px] fill-current sm:h-[22px] sm:w-[22px]"
      >
        <path d="M5.372 3.5A2.372 2.372 0 1 0 5.372 8.244 2.372 2.372 0 0 0 5.372 3.5ZM3.5 9.75h3.744V20.5H3.5V9.75Zm6.147 0h3.591v1.468h.05c.5-.947 1.723-1.946 3.548-1.946 3.795 0 4.496 2.497 4.496 5.744V20.5h-3.741v-4.836c0-1.154-.022-2.637-1.607-2.637-1.609 0-1.855 1.256-1.855 2.553V20.5H9.647V9.75Z" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-[20px] w-[20px] sm:h-[22px] sm:w-[22px]"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Section 06 — Contact.
 * Cinematic contact introduction and translucent Formspree panel.
 */
export function ContactSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const socialLinksToShow = socialLinks.filter(
    (link): link is typeof link & {
      href: string;
      id: 'github' | 'linkedin' | 'instagram';
    } =>
      link.href !== null && ['github', 'linkedin', 'instagram'].includes(link.id),
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) {
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERIES.reducedMotion, () => {
        gsap.set('[data-contact-reveal]', { clearProps: 'transform,opacity' });
        gsap.set('[data-contact-atmosphere]', { clearProps: 'transform,opacity' });
      });

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const items = gsap.utils.toArray<HTMLElement>('[data-contact-reveal]', section);
        if (items.length === 0) {
          return;
        }

        gsap.fromTo(
          items,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.1,
            ease: EASE.editorial,
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: items[0],
              start: 'top 84%',
              once: true,
            },
          },
        );

        const atmosphere = gsap.utils.toArray<HTMLElement>(
          '[data-contact-atmosphere]',
          section,
        );
        atmosphere.forEach((element, index) => {
          gsap.to(element, {
            y: index % 2 === 0 ? 18 : -14,
            x: index % 2 === 0 ? -6 : 8,
            opacity: index % 2 === 0 ? 0.88 : 0.96,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          });
        });
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="contact-heading"
      data-nav-theme="dark"
      className="relative isolate scroll-mt-24 overflow-hidden bg-[#171716] text-white"
    >
      <div aria-hidden="true" className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(179,42,34,0.34),transparent_28%),linear-gradient(135deg,#171716_0%,#24201d_48%,#101010_100%)]" />
        <div data-contact-atmosphere className="absolute -top-[18%] left-[-10%] h-[70%] w-[58%] rotate-[18deg] rounded-[50%] border border-white/8 bg-[linear-gradient(145deg,rgba(180,55,43,0.42),rgba(90,25,22,0.08)_70%,transparent)] blur-[1px]" />
        <div data-contact-atmosphere className="absolute -right-[12%] bottom-[-28%] h-[78%] w-[68%] -rotate-[14deg] rounded-[48%] border border-[#d0b9a1]/10 bg-[radial-gradient(ellipse_at_center,rgba(202,174,145,0.14),rgba(69,22,18,0.18)_52%,transparent_72%)]" />
        <div className="absolute top-[8%] right-[8%] h-28 w-28 rounded-full border border-white/10 sm:h-40 sm:w-40" />
        <div className="absolute right-[11.5%] top-[11.5%] h-7 w-7 rounded-full border border-[#e34a3f]/45 sm:h-10 sm:w-10" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100svh-2rem)] w-full max-w-[1400px] flex-col items-center px-5 py-16 sm:px-8 sm:py-20 lg:px-14 lg:py-24">
        <div
          data-contact-reveal
          className="flex w-full flex-col items-center text-center"
        >
          <span className="mb-6 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[#ef675b] sm:mb-8">
            Contact
          </span>
          <h2
            id="contact-heading"
            className="font-hero-name text-[clamp(4.25rem,11vw,9.25rem)] font-normal uppercase leading-[0.82] tracking-[-0.035em] text-[#f3eee6]"
          >
            <span className="block">Let's</span>
            <span className="block">Create</span>
          </h2>
          <p
            className="mt-7 max-w-xl font-body text-sm leading-relaxed text-white/70 sm:mt-9 sm:text-base"
          >
            Open to freelance, collaborations and interesting problems.
          </p>

          <nav aria-label="Social links" className="mt-7 sm:mt-9">
            <ul className="flex items-center gap-3" role="list">
              {socialLinksToShow.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="interactive"
                    aria-label={link.label}
                    className="group inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/18 bg-white/[0.04] text-[#f3eee6] transition-[border-color,background-color,transform,box-shadow,color] duration-200 hover:-translate-y-0.5 hover:scale-[1.03] hover:border-[#ef675b]/70 hover:bg-[#ef675b]/15 hover:text-white hover:shadow-[0_8px_20px_rgba(179,42,34,.16)] active:translate-y-0 active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#ef675b] sm:h-14 sm:w-14"
                  >
                    <span className="flex h-full w-full items-center justify-center transition-transform duration-200 group-hover:scale-[1.04]">
                      <SocialBrandIcon id={link.id} />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div data-contact-reveal className="mt-14 w-full max-w-[760px] sm:mt-20 lg:mt-24">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
