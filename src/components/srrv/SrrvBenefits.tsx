import { motion } from 'motion/react';
import { SRRV_BENEFIT_ROWS } from '../../data/srrvEditorial';

const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;

export function SrrvBenefits() {
  return (
    <section
      id="overview"
      aria-labelledby="srrv-overview-heading"
      className="scroll-mt-32 bg-white text-[#111111] py-20 sm:py-28 lg:py-36 border-t border-[#101C34]/10"
    >
      <div className="editorial-container space-y-16 sm:space-y-24">
        {/* Asymmetric Two-Column Editorial Opening */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A5262]">
              01 / The Possibilities
            </p>
            <h2
              id="srrv-overview-heading"
              className="text-[clamp(2.35rem,4.4vw,4.35rem)] font-light tracking-[-0.03em] leading-[1.04] text-[#101C34]"
            >
              More than a visa.
              <span className="block font-serif italic font-normal mt-1">
                A place to belong.
              </span>
            </h2>
            <p className="text-base sm:text-[1.08rem] leading-[1.65] text-[#4A5262] max-w-[40ch] pt-1">
              Permanent-style stability in the Philippines — built for foreign
              retirees and former Filipino citizens planning an unhurried life
              long-term.
            </p>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 space-y-6 text-[1.06rem] sm:text-[1.12rem] leading-[1.82] text-[#4A5262] max-w-[65ch] lg:pt-8">
            <p>
              The{' '}
              <strong className="font-semibold text-[#101C34]">
                Special Resident Retiree’s Visa (SRRV)
              </strong>{' '}
              is a special non-immigrant resident visa issued by the Bureau of
              Immigration upon endorsement by the{' '}
              <strong className="font-semibold text-[#101C34]">
                Philippine Retirement Authority (PRA)
              </strong>
              . Rather than renewing temporary tourist permits every few months,
              eligible foreign nationals and former Filipino citizens gain the
              freedom to reside indefinitely in the Philippines with unrestricted
              multiple-entry travel privileges.
            </p>
            <p>
              Under PRA’s modernized Expanded SRRV framework, the qualifying age
              was lowered to{' '}
              <strong className="font-semibold text-[#101C34]">
                40 years old
              </strong>{' '}
              and active enrollment options were consolidated around{' '}
              <strong className="font-semibold text-[#101C34]">
                SRRV Classic
              </strong>{' '}
              and{' '}
              <strong className="font-semibold text-[#101C34]">
                SRRV Courtesy / Expanded Courtesy
              </strong>{' '}
              pathways. Earlier tracks such as SRRV Smile and Human Touch have
              been phased out for new applications.
            </p>
          </div>
        </div>

        {/* Large Numbered Editorial Benefit Rows */}
        <div className="border-t border-[#101C34]/15">
          <ol>
            {SRRV_BENEFIT_ROWS.map((benefit, idx) => (
              <motion.li
                key={benefit.index}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.65,
                  delay: Math.min(idx * 0.06, 0.24),
                  ease: EASE_EDITORIAL,
                }}
                className="py-8 sm:py-11 border-b border-[#101C34]/12 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-baseline"
              >
                <div className="md:col-span-2">
                  <span
                    aria-hidden="true"
                    className="font-serif text-[clamp(2.5rem,4.4vw,4.5rem)] leading-none font-normal tabular-nums text-[#101C34]/25"
                  >
                    {benefit.index}
                  </span>
                </div>

                <div className="md:col-span-4">
                  <h3 className="text-[1.25rem] sm:text-[1.45rem] font-medium tracking-[-0.015em] leading-[1.28] text-[#101C34]">
                    {benefit.title}
                  </h3>
                </div>

                <div className="md:col-span-6">
                  <p className="text-[1rem] sm:text-[1.05rem] leading-[1.75] text-[#4A5262] max-w-[60ch]">
                    {benefit.description}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
