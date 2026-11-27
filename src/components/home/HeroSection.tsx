import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowDown } from 'lucide-react';
import { COMPANY_INFO } from '../../data/brand';
import { MagneticButton } from '../MagneticButton';

const HERO_VIDEO_SRC = '/assets/video/hero-coast.mp4';
const HERO_VIDEO_POSTER = '/assets/video/hero-coast-poster.webp';

interface HeroSectionProps {
  onFindVisa: () => void;
  onBookConsultation: () => void;
}

export function HeroSection({
  onFindVisa,
  onBookConsultation,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.defaultMuted = true;
      videoEl.muted = true;
      if (prefersReducedMotion) {
        videoEl.pause();
      } else {
        const tryPlay = () => {
          void videoEl.play().catch(() => {
            // Autoplay blocked by browser policy; video first-frame poster remains visible
          });
        };
        tryPlay();
        videoEl.addEventListener('canplay', tryPlay, { once: true });
      }
    }

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal-line', {
        yPercent: 105,
        opacity: 0,
        duration: 0.95,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
      gsap.from('.hero-fade-up', {
        y: 22,
        opacity: 0,
        duration: 0.8,
        delay: 0.35,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      aria-label="Expath Philippines introduction"
      className="relative min-h-[100svh] w-full flex flex-col justify-between bg-[#091224] text-white overflow-hidden"
    >
      {/* Full-bleed Philippine coastal aerial video backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#091224]">
        <video
          ref={videoRef}
          src={HERO_VIDEO_SRC}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster={HERO_VIDEO_POSTER}
          aria-hidden="true"
          className="w-full h-full object-cover"
        >
          <source src={HERO_VIDEO_SRC} type="video/mp4" />
        </video>
        {/* Black faded overlay ensuring crisp hero text legibility over bright daylight coastline */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/40 to-[#091224]/90"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/25"
        />
      </div>

      {/* Top breathing space below fixed header */}
      <div className="relative z-10 pt-24 sm:pt-36 editorial-container">
        <div className="hero-fade-up flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-[0.16em] uppercase text-white/75">
          <span>{COMPANY_INFO.city}, Philippines</span>
          <span aria-hidden="true" className="text-[#F5C400]">
            /
          </span>
          <span>{COMPANY_INFO.accreditation}</span>
          <span aria-hidden="true" className="hidden sm:inline text-[#F5C400]">
            /
          </span>
          <span className="hidden sm:inline text-[#F5C400] font-semibold">
            $0 SRRV Agency Fees
          </span>
        </div>
      </div>

      {/* Main editorial headline block */}
      <div className="relative z-10 editorial-container my-auto py-8 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-9">
            <h1 className="type-hero font-normal tracking-[-0.03em] text-white">
              <span className="block overflow-hidden pb-1">
                <span className="hero-reveal-line block font-light">
                  Your next chapter.
                </span>
              </span>
              <span className="block overflow-hidden pb-2">
                <span className="hero-reveal-line block">
                  Starts in{' '}
                  <em className="font-serif italic font-normal text-[#F5C400]">
                    the Philippines.
                  </em>
                </span>
              </span>
            </h1>

            <p className="hero-fade-up mt-5 sm:mt-9 max-w-xl text-base sm:text-[1.22rem] font-light leading-relaxed text-white/85">
              Professional guidance for your Philippine visa, residency, and
              immigration journey — from retirement and spousal visas to
              corporate permits and Bureau of Immigration representation.
            </p>

            <div className="hero-fade-up mt-7 sm:mt-11 flex flex-wrap items-center gap-3.5 sm:gap-4">
              <MagneticButton onClick={onFindVisa} variant="yellow">
                Find Your Visa
              </MagneticButton>
              <MagneticButton
                onClick={onBookConsultation}
                variant="outline-light"
              >
                Book a Consultation
              </MagneticButton>
            </div>
          </div>

          {/* Existing right-aligned editorial highlight: Signature Offer ($0 SRRV Agency Fees) */}
          <div className="lg:col-span-3 lg:pb-2 hero-fade-up">
            <div className="border-t-2 border-[#F5C400] pt-5 space-y-2 text-xs text-white/80">
              <p className="text-2xl sm:text-[1.7rem] font-semibold tracking-[-0.025em] leading-tight text-[#F5C400]">
                $0 Agency Fees
              </p>
              <p className="text-[13px] font-medium text-white">
                for SRRV Applications
              </p>
              <p className="leading-relaxed text-white/75">
                As an accredited marketer of the PRA, we handle your entire SRRV
                visa process without charging any agency fees!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom scroll cue — single-line layout across mobile & desktop */}
      <div className="relative z-10 editorial-container pb-6 sm:pb-9 flex items-center justify-between gap-3 border-t border-white/15 pt-4 sm:pt-5">
        <span className="text-[9.5px] sm:text-[11px] uppercase tracking-[0.06em] sm:tracking-[0.18em] text-white/65 whitespace-nowrap truncate">
          SRRV · 13A · 9G · 9A · MR · Downgrade · ECC
        </span>
        <button
          type="button"
          onClick={onFindVisa}
          className="inline-flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs uppercase tracking-[0.1em] sm:tracking-[0.16em] text-white/80 hover:text-[#F5C400] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="hidden sm:inline">Scroll to explore</span>
          <span className="sm:hidden">Explore</span>
          <ArrowDown
            size={13}
            aria-hidden="true"
            className="animate-bounce shrink-0"
          />
        </button>
      </div>
    </section>
  );
}
