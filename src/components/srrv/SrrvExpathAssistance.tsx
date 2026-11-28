import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';
import {
  COMPANY_INFO,
  OFFICIAL_ASSETS,
  VERIFIED_TESTIMONIALS,
} from '../../data/brand';
import { SRRV_EXPATH_SUPPORT_ITEMS } from '../../data/srrvEditorial';
import { subscribePublicTestimonials } from '../../lib/crmService';
import type { PublicTestimonialRecord } from '../../lib/crmTypes';

interface DisplayReview {
  id: string;
  author: string;
  service: string;
  quote: string;
  rating: number;
  platform: string;
}

export function SrrvExpathAssistance() {
  const [liveItems, setLiveItems] = useState<PublicTestimonialRecord[] | null>(
    null
  );
  const [reviewIdx, setReviewIdx] = useState(0);

  useEffect(() => {
    const unsub = subscribePublicTestimonials(
      (items) => setLiveItems(items),
      () => setLiveItems([])
    );
    return () => unsub();
  }, []);

  const srrvReviews = useMemo<DisplayReview[]>(() => {
    const liveSrrv = (liveItems ?? []).filter((item) =>
      item.service.toLowerCase().includes('srrv')
    );
    if (liveSrrv.length > 0) {
      return liveSrrv.map((item) => ({
        id: item.id,
        author: item.clientName,
        service: item.service,
        quote: item.quote,
        rating: item.rating,
        platform: item.source,
      }));
    }
    return VERIFIED_TESTIMONIALS.filter((t) =>
      t.service.toLowerCase().includes('srrv')
    ).map((item) => ({
      id: item.id,
      author: item.author,
      service: item.service,
      quote: item.quote,
      rating: item.rating,
      platform: item.platform,
    }));
  }, [liveItems]);

  const safeIdx = reviewIdx >= srrvReviews.length ? 0 : reviewIdx;
  const activeReview = srrvReviews[safeIdx];
  const pra = OFFICIAL_ASSETS.accreditations.pra;
  const team = OFFICIAL_ASSETS.team;

  const prevReview = () => {
    setReviewIdx((prev) =>
      prev <= 0 ? srrvReviews.length - 1 : prev - 1
    );
  };

  const nextReview = () => {
    setReviewIdx((prev) =>
      prev >= srrvReviews.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <section
      aria-labelledby="srrv-guidance-heading"
      className="bg-[#EFECE4] text-[#111111] py-20 sm:py-28 lg:py-36 border-t border-[#101C34]/10"
    >
      <div className="editorial-container space-y-20 sm:space-y-28">
        {/* Top Asymmetric Split: Genuine Team Photography + Expath PRA Guidance */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left 5 Columns: Official Team Photo & Unaltered PRA Seal */}
          <div className="lg:col-span-5 space-y-8">
            <figure className="space-y-3">
              <div className="aspect-[4/5] w-full overflow-hidden bg-[#101C34]/10">
                <picture>
                  <source srcSet={team.webp} type="image/webp" />
                  <img
                    src={team.jpeg}
                    alt={team.alt}
                    width={team.width}
                    height={team.height}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                </picture>
              </div>
              <figcaption className="text-xs font-serif italic text-[#4A5262]">
                The Expath Philippine Visa Consultancy team at Park Centrale,
                Cebu IT Park.
              </figcaption>
            </figure>

            {/* Official PRA Accreditation Block — Original Seal Proportions & Colors */}
            <div className="bg-white border border-[#101C34]/12 p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-5">
                <div className="w-20 h-20 shrink-0 flex items-center justify-center">
                  <picture>
                    <source srcSet={pra.webp} type="image/webp" />
                    <img
                      src={pra.png}
                      alt={pra.alt}
                      width={pra.width}
                      height={pra.height}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-contain"
                    />
                  </picture>
                </div>
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#4A5262]">
                    {pra.relationship}
                  </p>
                  <h3 className="text-base font-semibold text-[#101C34]">
                    {pra.name}
                  </h3>
                  <p className="text-sm font-semibold text-[#101C34] underline decoration-[#F5C400] decoration-2 underline-offset-4">
                    $0 Agency Fees for SRRV
                  </p>
                </div>
              </div>
              <p className="text-xs leading-[1.68] text-[#4A5262]">
                {pra.caption} {COMPANY_INFO.agencyDisclaimer}
              </p>
            </div>
          </div>

          {/* Right 7 Columns: Editorial Narrative + 6 Ways Expath Supports You */}
          <div className="lg:col-span-7 space-y-12">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A5262]">
                06 / Guidance That Matters
              </p>
              <h2
                id="srrv-guidance-heading"
                className="text-[clamp(2.35rem,4.3vw,4.25rem)] font-light tracking-[-0.03em] leading-[1.04] text-[#101C34]"
              >
                A complicated process.
                <span className="block font-serif italic font-normal mt-1">
                  A clearer way forward.
                </span>
              </h2>
              <p className="text-[1.05rem] leading-[1.8] text-[#4A5262] max-w-[60ch]">
                Relocating to a new country involves bank compliance, apostilled
                records, medical forms, and unfamiliar government offices. As an
                official{' '}
                <strong className="font-semibold text-[#101C34]">
                  PRA Accredited Marketer in Cebu
                </strong>
                , Expath handles your SRRV coordination personally — with{' '}
                <strong className="font-semibold text-[#101C34]">
                  $0 in agency fees
                </strong>{' '}
                for SRRV applications, renewals, and cancellations.
              </p>
            </div>

            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8 border-t border-[#101C34]/15 pt-8">
              {SRRV_EXPATH_SUPPORT_ITEMS.map((item) => (
                <li
                  key={item.number}
                  className="space-y-2 pb-6 border-b border-[#101C34]/12"
                >
                  <span className="text-xs font-semibold tabular-nums tracking-[0.15em] text-[#4A5262]">
                    {item.number}
                  </span>
                  <h3 className="text-lg font-medium text-[#101C34] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-[1.7] text-[#4A5262]">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Genuine SRRV Client Testimonials (Connected to Published Mini CRM Records) */}
        {activeReview ? (
          <div className="pt-14 sm:pt-18 border-t border-[#101C34]/15">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4 space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#4A5262]">
                  Verified SRRV Client Feedback
                </p>
                <h3 className="text-2xl sm:text-[1.85rem] font-light tracking-[-0.02em] leading-[1.15] text-[#101C34]">
                  In the words of retirees we have assisted.
                </h3>
                <p className="text-xs leading-relaxed text-[#4A5262]">
                  Genuine published reviews from SRRV applicants supported by our
                  Cebu team.
                </p>

                {srrvReviews.length > 1 ? (
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={prevReview}
                      aria-label="Previous SRRV client review"
                      className="w-11 h-11 inline-flex items-center justify-center border border-[#101C34]/20 bg-white text-[#101C34] hover:bg-[#101C34] hover:text-white hover:border-[#101C34] rounded-[2px] transition-colors cursor-pointer"
                    >
                      <ArrowLeft size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={nextReview}
                      aria-label="Next SRRV client review"
                      className="w-11 h-11 inline-flex items-center justify-center border border-[#101C34]/20 bg-white text-[#101C34] hover:bg-[#101C34] hover:text-white hover:border-[#101C34] rounded-[2px] transition-colors cursor-pointer"
                    >
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                    <span className="text-xs font-semibold tabular-nums tracking-[0.16em] text-[#4A5262] pl-2">
                      {String(safeIdx + 1).padStart(2, '0')} /{' '}
                      {String(srrvReviews.length).padStart(2, '0')}
                    </span>
                  </div>
                ) : null}
              </div>

              <div className="lg:col-span-8 bg-white border border-[#101C34]/12 p-7 sm:p-11">
                <AnimatePresence mode="wait">
                  <motion.figure
                    key={activeReview.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    <div
                      className="flex items-center gap-1"
                      aria-label={`${activeReview.rating} out of 5 stars`}
                    >
                      {Array.from({ length: activeReview.rating }).map((_, i) => (
                        <Star
                          key={i}
                          size={15}
                          aria-hidden="true"
                          className="fill-[#D4A600] text-[#D4A600]"
                        />
                      ))}
                    </div>

                    <blockquote className="font-serif italic text-[clamp(1.3rem,2.2vw,1.95rem)] leading-[1.45] text-[#101C34]">
                      “{activeReview.quote}”
                    </blockquote>

                    <figcaption className="pt-4 border-t border-[#101C34]/10 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <div>
                        <span className="font-semibold text-[#101C34]">
                          {activeReview.author}
                        </span>
                        <span aria-hidden="true" className="mx-2 text-[#4A5262]/60">
                          ·
                        </span>
                        <span className="text-[#4A5262]">
                          {activeReview.service}
                        </span>
                      </div>
                      <span className="text-xs uppercase tracking-[0.14em] text-[#4A5262]">
                        Source: {activeReview.platform}
                      </span>
                    </figcaption>
                  </motion.figure>
                </AnimatePresence>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
