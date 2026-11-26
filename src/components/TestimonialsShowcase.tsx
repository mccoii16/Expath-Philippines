import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Pause, Play, Star } from 'lucide-react';
import { VERIFIED_TESTIMONIALS } from '../data/brand';
import {
  formatSlideCounter,
  nextSlideIndex,
  prevSlideIndex,
  resolveSwipeAction,
} from '../lib/testimonials';
import { subscribePublicTestimonials } from '../lib/crmService';
import type { PublicTestimonialRecord } from '../lib/crmTypes';

interface TestimonialsShowcaseProps {
  background?: 'paper' | 'white';
  id?: string;
}

interface DisplayTestimonial {
  id: string;
  author: string;
  service: string;
  quote: string;
  rating: number;
  platform: string;
}

const AUTO_ADVANCE_MS = 9500;

export function TestimonialsShowcase({
  background = 'paper',
  id = 'client-testimonials',
}: TestimonialsShowcaseProps) {
  const [liveItems, setLiveItems] = useState<PublicTestimonialRecord[] | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    const unsub = subscribePublicTestimonials(
      (items) => setLiveItems(items),
      () => setLiveItems([])
    );
    return () => unsub();
  }, []);

  const displayItems = useMemo<DisplayTestimonial[]>(() => {
    if (liveItems && liveItems.length > 0) {
      return liveItems.map((item) => ({
        id: item.id,
        author: item.clientName,
        service: item.service,
        quote: item.quote,
        rating: item.rating,
        platform: item.source,
      }));
    }
    // Graceful fallback to Expath's 4 genuine verified reviews before CMS import
    return VERIFIED_TESTIMONIALS.map((item) => ({
      id: item.id,
      author: item.author,
      service: item.service,
      quote: item.quote,
      rating: item.rating,
      platform: item.platform,
    }));
  }, [liveItems]);

  const total = displayItems.length;

  useEffect(() => {
    if (activeIndex >= total && total > 0) {
      setActiveIndex(0);
    }
  }, [activeIndex, total]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const goNext = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => nextSlideIndex(prev, total));
  }, [total]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => prevSlideIndex(prev, total));
  }, [total]);

  const goTo = useCallback(
    (targetIdx: number) => {
      if (targetIdx === activeIndex) return;
      setDirection(targetIdx > activeIndex ? 1 : -1);
      setActiveIndex(targetIdx);
    },
    [activeIndex]
  );

  const effectivelyPaused = isPaused || isHoverPaused || prefersReducedMotion;

  useEffect(() => {
    if (effectivelyPaused || total <= 1) return;
    const timer = window.setTimeout(goNext, AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, effectivelyPaused, goNext, total]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    const startY = touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    const touch = e.changedTouches[0];
    if (startX === null || startY === null || !touch) return;

    const deltaX = touch.clientX - startX;
    const deltaY = touch.clientY - startY;
    if (Math.abs(deltaY) > Math.abs(deltaX)) return;

    const action = resolveSwipeAction(deltaX);
    if (action === 'next') goNext();
    if (action === 'prev') goPrev();
  };

  const current = displayItems[activeIndex];
  if (!current) return null;

  const bgClass = background === 'white' ? 'bg-white' : 'bg-[#F6F5F0]';
  const progressRatio = ((activeIndex + 1) / total) * 100;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      onMouseEnter={() => setIsHoverPaused(true)}
      onMouseLeave={() => setIsHoverPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`${bgClass} py-24 sm:py-32 lg:py-40 border-t border-[#101C34]/10`}
    >
      <div className="editorial-container">
        <div className="max-w-5xl mx-auto">
          {/* Editorial Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#101C34]/15">
            <div className="space-y-1">
              <h2
                id={`${id}-heading`}
                className="type-label text-[#4A5262]"
              >
                Verified Client Experiences
              </h2>
              <p className="text-xs text-[#4A5262]">
                Genuine feedback shared by Expath Philippine Visa Consultancy
                clients
              </p>
            </div>

            <div className="flex items-center gap-4">
              <span
                aria-live="polite"
                className="text-xs font-semibold tracking-[0.18em] tabular-nums text-[#101C34]"
              >
                {formatSlideCounter(activeIndex, total)}
              </span>

              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={
                  isPaused
                    ? 'Resume automatic testimonial rotation'
                    : 'Pause automatic testimonial rotation'
                }
                aria-pressed={isPaused}
                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4A5262] hover:text-[#101C34] transition-colors cursor-pointer px-2 py-1"
              >
                {isPaused ? (
                  <>
                    <Play size={12} aria-hidden="true" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause size={12} aria-hidden="true" />
                    <span>Pause</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Featured Editorial Quote Stage */}
          <div className="relative pt-10 sm:pt-14 pb-10 sm:pb-12 min-h-[300px] sm:min-h-[330px] flex flex-col justify-between">
            {/* Subtle Editorial Opening Mark */}
            <span
              aria-hidden="true"
              className="font-serif text-7xl sm:text-8xl leading-none text-[#101C34]/12 select-none block -mb-6 sm:-mb-8"
            >
              “
            </span>

            <AnimatePresence mode="wait" initial={false}>
              <motion.figure
                key={current.id}
                initial={{ opacity: 0, y: direction > 0 ? 14 : -14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: direction > 0 ? -12 : 12 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-10"
              >
                <div className="overflow-hidden">
                  <motion.blockquote
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.38,
                      delay: 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`font-serif italic font-normal text-[#101C34] ${
                      current.quote.length > 260
                        ? 'text-[clamp(1.4rem,2.45vw,2.15rem)] leading-[1.42]'
                        : 'text-[clamp(1.65rem,3vw,2.65rem)] leading-[1.32]'
                    }`}
                  >
                    “{current.quote}”
                  </motion.blockquote>
                </div>

                {/* Client Attribution & Verified 5-Star Rating */}
                <figcaption className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pt-2">
                  <div className="space-y-2">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${current.rating} out of 5 stars`}
                    >
                      {Array.from({ length: current.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={15}
                          aria-hidden="true"
                          className="fill-[#D4A600] text-[#D4A600]"
                        />
                      ))}
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="text-base sm:text-lg font-semibold text-[#101C34]">
                        {current.author}
                      </span>
                      <span aria-hidden="true" className="text-[#4A5262]/60">
                        ·
                      </span>
                      <span className="text-sm text-[#4A5262]">
                        {current.service}
                      </span>
                    </div>

                    <p className="text-xs uppercase tracking-[0.14em] text-[#4A5262]">
                      Source: {current.platform}
                    </p>
                  </div>

                  {/* Minimal Navigation Controls */}
                  <div className="flex items-center gap-3 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous client testimonial"
                      className="w-11 h-11 inline-flex items-center justify-center border border-[#101C34]/20 text-[#101C34] hover:bg-[#101C34] hover:text-white hover:border-[#101C34] rounded-[2px] transition-colors duration-200 cursor-pointer"
                    >
                      <ArrowLeft size={17} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next client testimonial"
                      className="w-11 h-11 inline-flex items-center justify-center border border-[#101C34]/20 text-[#101C34] hover:bg-[#101C34] hover:text-white hover:border-[#101C34] rounded-[2px] transition-colors duration-200 cursor-pointer"
                    >
                      <ArrowRight size={17} aria-hidden="true" />
                    </button>
                  </div>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          {/* Minimal Progress Rail & Direct Slide Selectors */}
          <div className="pt-6 border-t border-[#101C34]/15 space-y-5">
            <div className="relative h-[2px] w-full bg-[#101C34]/12 overflow-hidden">
              <motion.div
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-[#101C34]"
                animate={{ width: `${progressRatio}%` }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>

            <div
              role="tablist"
              aria-label="Select a client testimonial"
              className="grid grid-cols-2 sm:grid-cols-4 gap-4"
            >
              {displayItems.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => goTo(idx)}
                    className={`text-left py-2 transition-colors cursor-pointer group ${
                      isActive
                        ? 'text-[#101C34]'
                        : 'text-[#4A5262]/70 hover:text-[#101C34]'
                    }`}
                  >
                    <span className="block text-[11px] font-semibold tracking-[0.14em] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`block text-sm mt-0.5 truncate ${
                        isActive ? 'font-semibold' : 'font-normal'
                      }`}
                    >
                      {item.author}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
