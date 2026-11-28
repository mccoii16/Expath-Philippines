import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, ChevronRight } from 'lucide-react';
import { SERVICE_IMAGES } from '../../data/serviceImages';

interface SrrvEditorialHeroProps {
  onExploreOptions: () => void;
  onConsult: () => void;
}

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

export function SrrvEditorialHero({
  onExploreOptions,
  onConsult,
}: SrrvEditorialHeroProps) {
  const heroAsset = SERVICE_IMAGES['srrv-retirement-visa'];

  return (
    <header className="bg-[#F6F5F0] text-[#101C34] pt-24 sm:pt-28 lg:pt-32 pb-12 sm:pb-16 lg:pb-20">
      <div className="editorial-container">
        {/* Minimal Editorial Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 sm:mb-12">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-[#4A5262]">
            <li>
              <Link
                to="/"
                className="hover:text-[#101C34] hover:underline underline-offset-4 transition-colors"
              >
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-[#4A5262]/60" />
            </li>
            <li>
              <Link
                to="/services"
                className="hover:text-[#101C34] hover:underline underline-offset-4 transition-colors"
              >
                Residency &amp; Long-Term Stay
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={13} className="text-[#4A5262]/60" />
            </li>
            <li aria-current="page" className="font-medium text-[#101C34]">
              SRRV
            </li>
          </ol>
        </nav>

        {/* Masthead Editorial Label */}
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#101C34]/12 mb-8 sm:mb-12">
          <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#4A5262]">
            Retirement in the Philippines
          </p>
          <p className="hidden sm:block text-xs text-[#4A5262]">
            Philippine Retirement Authority · Official Accredited Marketer
          </p>
        </div>

        {/* Asymmetric Editorial Masthead Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end pb-10 sm:pb-14 lg:pb-16">
          {/* Left 7 Columns: Expressive Fluid Display Headline */}
          <div className="lg:col-span-7">
            <div
              aria-hidden="false"
              className="text-[clamp(3rem,6.6vw,6.5rem)] font-light tracking-[-0.035em] leading-[0.96] text-[#101C34]"
            >
              <span className="block overflow-hidden pb-1">
                <motion.span
                  initial={{ y: '100%', opacity: 0.2 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{ duration: 0.72, ease: EASE_EDITORIAL }}
                  className="block"
                >
                  Your retirement.
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-2">
                <motion.span
                  initial={{ y: '100%', opacity: 0.2 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.78,
                    delay: 0.1,
                    ease: EASE_EDITORIAL,
                  }}
                  className="block font-serif italic font-normal text-[#101C34]"
                >
                  Your next chapter.
                </motion.span>
              </span>
            </div>
          </div>

          {/* Right 5 Columns: Sole SEO H1 + Concise Introduction + Primary/Secondary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18, ease: EASE_EDITORIAL }}
            className="lg:col-span-5 space-y-6 lg:pb-2"
          >
            <div className="space-y-3">
              <h1 className="text-[clamp(1.25rem,1.75vw,1.65rem)] font-semibold tracking-[-0.018em] leading-[1.2] text-[#101C34]">
                Special Resident Retiree’s Visa (SRRV)
              </h1>
              <p className="text-[1.03rem] sm:text-[1.1rem] leading-[1.7] text-[#4A5262] max-w-[52ch]">
                Discover a long-term future in the Philippines with a retirement
                visa pathway suited to your circumstances, supported by
                accredited immigration guidance in Cebu.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExploreOptions}
                className="inline-flex items-center justify-center gap-2 bg-[#101C34] text-white hover:bg-[#1B2B4B] px-5 py-3.5 text-[0.84rem] font-semibold tracking-[0.01em] rounded-[2px] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer min-h-[46px]"
              >
                <span>Explore Your SRRV Options</span>
                <ArrowDown size={15} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onConsult}
                className="inline-flex items-center justify-center gap-2 border border-[#101C34]/25 text-[#101C34] hover:border-[#101C34] hover:bg-[#101C34]/[0.04] px-5 py-3.5 text-[0.84rem] font-semibold tracking-[0.01em] rounded-[2px] whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer min-h-[46px]"
              >
                <span>Speak With a Consultant</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Panoramic Editorial Photography — Natural Color, Zero Dark Scrim */}
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0.75, clipPath: 'inset(3% 0% 0% 0%)' }}
            animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
            transition={{ duration: 0.85, delay: 0.14, ease: EASE_EDITORIAL }}
            className="relative w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9] overflow-hidden bg-[#EAE7DF]"
          >
            <motion.img
              src={heroAsset.src}
              alt={heroAsset.alt}
              width={heroAsset.width}
              height={heroAsset.height}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              style={{ objectPosition: heroAsset.objectPosition }}
              initial={{ scale: 1.04 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.05, delay: 0.1, ease: EASE_EDITORIAL }}
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* Subtle Editorial Caption & Minimal Scroll Cue */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1 text-xs text-[#4A5262]">
            <p className="font-serif italic text-[0.95rem] text-[#4A5262]">
              Indefinite multiple-entry residency in the Philippines — administered by
              the Philippine Retirement Authority (PRA).
            </p>
            <button
              type="button"
              onClick={() => {
                const el = document.getElementById('overview');
                if (el) {
                  const top = el.getBoundingClientRect().top + window.scrollY - 120;
                  window.scrollTo({ top, behavior: 'smooth' });
                }
              }}
              className="hidden sm:inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#101C34] hover:text-[#101C34]/75 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Scroll to guide</span>
              <motion.span
                aria-hidden="true"
                animate={{ y: [0, 3, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowDown size={13} />
              </motion.span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
