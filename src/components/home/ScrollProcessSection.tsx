import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import { CLIENT_PROCESS_STEPS } from '../../data/brand';

gsap.registerPlugin(ScrollTrigger);

export function ScrollProcessSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressLineRef = useRef<HTMLDivElement | null>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    const ctx = gsap.context(() => {
      if (!prefersReduced && progressLineRef.current) {
        gsap.fromTo(
          progressLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '.process-steps-track',
              start: 'top 65%',
              end: 'bottom 75%',
              scrub: 0.4,
            },
          }
        );
      }

      const stepEls = gsap.utils.toArray<HTMLElement>('.process-step-card');
      stepEls.forEach((el, idx) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => setActiveStep(idx),
          onEnterBack: () => setActiveStep(idx),
        });
      });
    }, section);

    return () => ctx.revert();
  }, []);

  const currentVisual = CLIENT_PROCESS_STEPS[activeStep] ?? CLIENT_PROCESS_STEPS[0];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="process-heading"
      className="bg-[#F6F5F0] py-24 sm:py-32 lg:py-40"
    >
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left 5 columns: Sticky editorial narrative + crossfading image */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8">
            <div>
              <p className="type-label text-[#4A5262] mb-4">
                Structured Client Journey
              </p>
              <h2
                id="process-heading"
                className="type-section font-normal text-[#101C34]"
              >
                From uncertainty{' '}
                <span className="block font-serif italic font-normal text-[#101C34]/80 mt-1">
                  to your next chapter.
                </span>
              </h2>
              <p className="mt-6 text-[1.02rem] leading-relaxed text-[#4A5262] max-w-md">
                A clear five-stage consultancy workflow designed to replace
                guesswork with steady preparation, accompaniment, and timely
                updates.
              </p>
            </div>

            <div className="hidden lg:block relative aspect-[16/11] w-full overflow-hidden bg-[#101C34]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentVisual.number}
                  src={currentVisual.image}
                  alt={currentVisual.imageAlt}
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full object-cover"
                />
              </AnimatePresence>
              <div className="absolute bottom-4 left-4 bg-[#101C34]/85 backdrop-blur-sm text-white px-4 py-2 text-xs tracking-[0.14em] uppercase">
                Step {currentVisual.number} · {currentVisual.title}
              </div>
            </div>
          </div>

          {/* Right 7 columns: Scroll-driven vertical timeline with thin yellow progress line */}
          <div className="lg:col-span-7 process-steps-track relative pl-8 sm:pl-12">
            {/* Base vertical hairline */}
            <div
              aria-hidden="true"
              className="absolute left-0 top-2 bottom-2 w-[2px] bg-[#101C34]/12"
            />
            {/* Animated yellow progress rail */}
            <div
              ref={progressLineRef}
              aria-hidden="true"
              className="absolute left-0 top-2 bottom-2 w-[2px] bg-[#F5C400] origin-top"
            />

            <ol className="space-y-12 sm:space-y-16">
              {CLIENT_PROCESS_STEPS.map((step, idx) => {
                const isCurrent = idx === activeStep;
                return (
                  <li
                    key={step.number}
                    className={`process-step-card relative pb-10 sm:pb-12 border-b border-[#101C34]/12 last:border-b-0 transition-opacity duration-300 ${
                      isCurrent ? 'opacity-100' : 'opacity-80 hover:opacity-100'
                    }`}
                  >
                    {/* Minimal geometric node on timeline */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[37px] sm:-left-[53px] top-2 w-2.5 h-2.5 transition-colors duration-300 ${
                        idx <= activeStep
                          ? 'bg-[#F5C400] ring-4 ring-[#F6F5F0]'
                          : 'bg-[#101C34]/25 ring-4 ring-[#F6F5F0]'
                      }`}
                    />

                    <div className="flex flex-col sm:flex-row sm:items-baseline gap-3 sm:gap-7">
                      <span className="text-4xl sm:text-5xl font-light tracking-[-0.04em] tabular-nums text-[#101C34]/30">
                        {step.number}
                      </span>
                      <div className="space-y-3">
                        <h3 className="text-2xl sm:text-[1.75rem] font-medium tracking-[-0.015em] text-[#101C34]">
                          {step.title}
                        </h3>
                        <p className="text-[1.02rem] leading-[1.7] text-[#4A5262] max-w-xl">
                          {step.summary}
                        </p>
                        <p className="text-sm text-[#101C34]/80 pt-1">
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
