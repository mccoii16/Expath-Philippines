import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { VISA_FINDER_PURPOSE_OPTIONS } from '../../lib/visaFinderQuestions';
import { MagneticButton } from '../MagneticButton';
import { VisaFinderIcon } from './VisaFinderIcon';

export function VisaFinderHomepageSection() {
  const featuredPurposes = VISA_FINDER_PURPOSE_OPTIONS.filter(
    (opt) => opt.featuredOnHomepage
  );

  return (
    <section
      id="visa-finder-promo"
      aria-labelledby="home-visa-finder-heading"
      className="bg-white py-20 sm:py-28 border-t border-[#101C34]/10"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: Editorial Introduction & Primary CTA */}
          <div className="lg:col-span-5 space-y-6 scroll-reveal">
            <p className="type-label text-[#4A5262]">FIND YOUR PATH</p>
            <h2
              id="home-visa-finder-heading"
              className="type-subhead sm:text-[2.65rem] font-normal tracking-[-0.025em] leading-[1.08] text-[#101C34]"
            >
              Not sure which visa is right for you?
            </h2>
            <p className="text-[0.98rem] sm:text-[1.02rem] leading-[1.75] text-[#4A5262] max-w-md">
              Whether you&apos;re planning to retire, work, reunite with family,
              or extend your stay, discover which Philippine visa options may
              suit your circumstances.
            </p>
            <div className="pt-1 space-y-3">
              <MagneticButton to="/visa-finder" variant="yellow">
                Find My Visa
              </MagneticButton>
              <p className="text-xs text-[#4A5262]">
                Free to use. No registration required.
              </p>
            </div>
          </div>

          {/* Right Column: Compact Deep Navy Interactive Purpose Preview */}
          <div className="lg:col-span-7 bg-[#101C34] text-white rounded-[2px] p-6 sm:p-8 lg:p-9 scroll-reveal">
            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-white/15">
              <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F5C400]">
                Philippine Visa Finder
              </p>
              <span className="text-xs text-white/60">
                Select a starting goal
              </span>
            </div>

            <ul className="divide-y divide-white/12">
              {featuredPurposes.map((purpose) => (
                <li key={purpose.id}>
                  <Link
                    to={`/visa-finder?purpose=${encodeURIComponent(purpose.id)}`}
                    className="group flex items-center justify-between gap-4 min-h-[54px] py-3.5 text-white hover:text-[#F5C400] transition-colors duration-200"
                  >
                    <span className="flex items-center gap-3.5 min-w-0">
                      <VisaFinderIcon
                        icon={purpose.icon}
                        size={17}
                        className="text-[#F5C400] shrink-0"
                      />
                      <span className="text-[0.95rem] sm:text-[1rem] font-medium truncate">
                        {purpose.shortLabel}
                      </span>
                    </span>
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="text-white/55 shrink-0 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#F5C400]"
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="pt-4 mt-1 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
              <Link
                to="/visa-finder?purpose=not-sure"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75 hover:text-white editorial-link min-h-[36px]"
              >
                <span>Not sure where to start? Answer a few general questions</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
