import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { COMPANY_INFO, OFFICIAL_ASSETS } from '../data/brand';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface TeamShowcaseSectionProps {
  variant?: 'home' | 'about';
  background?: 'paper' | 'white';
}

export function TeamShowcaseSection({
  variant = 'home',
  background = 'paper',
}: TeamShowcaseSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const photoFrameRef = useRef<HTMLDivElement | null>(null);
  const ruleRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      if (photoFrameRef.current) {
        gsap.fromTo(
          photoFrameRef.current,
          { clipPath: 'inset(8% 0% 0% 0%)', opacity: 0.01, y: 24 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            y: 0,
            duration: 1.0,
            ease: 'power3.out',
            clearProps: 'clipPath,transform,opacity',
            scrollTrigger: {
              trigger: photoFrameRef.current,
              start: 'top 84%',
              once: true,
            },
          }
        );

        gsap.to(photoFrameRef.current, {
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      if (ruleRef.current) {
        gsap.from(ruleRef.current, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: ruleRef.current,
            start: 'top 86%',
            once: true,
          },
        });
      }

      gsap.from('.team-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const bgClass = background === 'white' ? 'bg-white' : 'bg-[#F6F5F0]';
  const isHome = variant === 'home';

  return (
    <section
      ref={sectionRef}
      aria-labelledby="team-showcase-heading"
      className={`${bgClass} py-24 sm:py-32 lg:py-40 overflow-hidden`}
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Asymmetric Editorial Copy Column */}
          <div
            className={`lg:col-span-6 space-y-8 ${
              isHome ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            <div className="space-y-4">
              <p className="team-stagger type-label text-[#4A5262]">
                The People Behind Your Journey
              </p>
              <div
                ref={ruleRef}
                aria-hidden="true"
                className="h-px w-16 bg-[#101C34]/25"
              />
              <h2
                id="team-showcase-heading"
                className="team-stagger type-section font-normal text-[#101C34]"
              >
                Real people.
                <span className="block font-serif italic font-normal text-[#101C34]/80 mt-1">
                  Dedicated to your next chapter.
                </span>
              </h2>
            </div>

            <div className="team-stagger space-y-5 text-[1.05rem] leading-[1.8] text-[#4A5262] max-w-[58ch]">
              <p>
                {COMPANY_INFO.legalName} operates from our office at{' '}
                {COMPANY_INFO.addressLine1}, {COMPANY_INFO.addressLine2}. As an
                official PRA Accredited Marketer and dedicated Bureau of
                Immigration consultancy partner, we work face-to-face with every
                client — never as an anonymous online portal.
              </p>
              <p>
                Whether you are retiring under the SRRV program, building a life
                with your Filipino spouse, relocating for employment, or sorting
                out an extension or exit clearance, our Cebu team prepares each
                document thoroughly and walks beside you through required
                government office visits.
              </p>
            </div>

            <div className="team-stagger pt-2 border-t border-[#101C34]/12 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#4A5262]">
                  Cebu City Desk
                </p>
                <p className="mt-1.5 text-[#101C34] font-medium leading-relaxed">
                  {COMPANY_INFO.addressLine1}
                  <br />
                  {COMPANY_INFO.addressLine2}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#4A5262]">
                  Direct Support
                </p>
                <p className="mt-1.5 text-[#101C34] font-medium leading-relaxed">
                  In-person assistance in Cebu &amp; remote guidance for
                  worldwide applicants.
                </p>
              </div>
            </div>

            <div className="team-stagger pt-2 flex flex-wrap items-center gap-5">
              {isHome ? (
                <>
                  <MagneticButton to="/about" variant="navy">
                    Meet Expath Philippines
                  </MagneticButton>
                  <MagneticButton to="/contact" variant="outline-dark">
                    Speak With Our Team
                  </MagneticButton>
                </>
              ) : (
                <>
                  <MagneticButton to="/services" variant="navy">
                    Explore Our Services
                  </MagneticButton>
                  <MagneticButton to="/contact" variant="outline-dark">
                    Contact Our Cebu Office
                  </MagneticButton>
                </>
              )}
            </div>
          </div>

          {/* Official Team Photograph Column (Exact 3:4 Native Composition Preserved) */}
          <div
            className={`lg:col-span-6 ${isHome ? 'lg:order-2' : 'lg:order-1'}`}
          >
            <div
              ref={photoFrameRef}
              className="w-full max-w-[540px] mx-auto lg:mx-0 lg:ml-auto"
            >
              <figure className="space-y-4">
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-white border border-[#101C34]/10 shadow-[0_24px_60px_rgba(16,28,52,0.08)]">
                  <picture>
                    <source
                      srcSet={OFFICIAL_ASSETS.team.webp}
                      type="image/webp"
                    />
                    <img
                      src={OFFICIAL_ASSETS.team.jpeg}
                      alt={OFFICIAL_ASSETS.team.alt}
                      width={OFFICIAL_ASSETS.team.width}
                      height={OFFICIAL_ASSETS.team.height}
                      loading={isHome ? 'lazy' : 'eager'}
                      decoding="async"
                      className="w-full h-full object-contain bg-white"
                    />
                  </picture>
                </div>
                <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4A5262] pt-1">
                  <span>Expath Philippine Visa Consultancy Team</span>
                  <span className="uppercase tracking-[0.12em]">
                    Cebu IT Park · Cebu City
                  </span>
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
