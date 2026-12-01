import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronRight } from 'lucide-react';

export function VisaFinderIntroduction() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="bg-[#F6F5F0] pt-28 sm:pt-32 pb-8 sm:pb-10 border-b border-[#101C34]/10">
      <div className="editorial-container">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="w-full space-y-4"
        >
          {/* Breadcrumb navigation */}
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-[#4A5262]"
          >
            <Link
              to="/"
              className="hover:text-[#101C34] transition-colors"
            >
              Home
            </Link>
            <ChevronRight size={13} aria-hidden="true" className="text-[#4A5262]/60" />
            <span className="text-[#101C34] font-medium" aria-current="page">
              Visa Finder
            </span>
          </nav>

          <p className="type-label text-[#4A5262] pt-1">
            YOUR IMMIGRATION JOURNEY
          </p>

          <h1 className="text-[2.25rem] sm:text-[3rem] lg:text-[3.35rem] font-normal tracking-[-0.028em] leading-[1.06] text-[#101C34]">
            Find your Philippine visa.
          </h1>

          <p className="text-[0.98rem] sm:text-[1.04rem] leading-[1.7] text-[#4A5262]">
            Answer a few questions about your plans and current circumstances to
            discover which Philippine visa or immigration services may be
            relevant to you.
          </p>

          <p className="text-xs leading-relaxed text-[#4A5262] pt-1">
            Free to use · No registration required · Provides preliminary
            guidance, not an official visa eligibility decision.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
