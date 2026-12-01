import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Info,
} from 'lucide-react';
import { trackVisaFinderEvent } from '../../lib/analytics';
import type { VisaFinderEvaluation } from '../../lib/visaFinderRules';
import { MagneticButton } from '../MagneticButton';

interface VisaFinderServiceRecommendationProps {
  evaluation: VisaFinderEvaluation;
  onDiscussOptions: () => void;
}

export function VisaFinderServiceRecommendation({
  evaluation,
  onDiscussOptions,
}: VisaFinderServiceRecommendationProps) {
  const { primaryService, urgentNotice, alternatives } = evaluation;

  const handleServiceLinkClick = (slug: string) => {
    trackVisaFinderEvent('visa_finder_service_click', {
      page_path: '/visa-finder',
      purpose_category: evaluation.purpose,
      service_slug: slug,
      outcome_type: evaluation.outcomeType,
    });
  };

  return (
    <div className="space-y-8">
      {/* Urgent / Time-Sensitive Advisory (only when flagged) */}
      {urgentNotice ? (
        <div
          role="alert"
          className="bg-[#FFF9E6] border border-[#101C34]/25 rounded-[2px] p-5 sm:p-6 flex items-start gap-4"
        >
          <AlertTriangle
            size={20}
            className="text-[#101C34] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold text-[#101C34]">
              {urgentNotice.title}
            </h3>
            <p className="text-sm leading-relaxed text-[#101C34]/85">
              {urgentNotice.body}
            </p>
          </div>
        </div>
      ) : null}

      {/* Primary Service Split Editorial Panel OR Individualized Consultation Panel */}
      {primaryService ? (
        <article className="bg-white border border-[#101C34]/12 rounded-[2px] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Approved Service Photograph */}
            <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[300px] lg:min-h-full bg-[#101C34]">
              <img
                src={primaryService.image.src}
                alt={primaryService.image.alt}
                width={primaryService.image.width}
                height={primaryService.image.height}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                style={{ objectPosition: primaryService.image.objectPosition }}
                className="w-full h-full object-cover absolute inset-0"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#091224]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#091224]/15"
              />
              <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-end h-full min-h-[240px] sm:min-h-[300px]">
                <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#F5C400]">
                  Preliminary Guidance · {primaryService.code}
                </span>
              </div>
            </div>

            {/* Editorial Details */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 space-y-6">
              <div className="space-y-3 border-b border-[#101C34]/10 pb-6">
                <p className="type-label text-[#4A5262]">
                  Potentially Relevant Service
                </p>
                <h3 className="text-[1.6rem] sm:text-[2rem] font-normal tracking-[-0.02em] leading-[1.15] text-[#101C34]">
                  {primaryService.officialName}
                </h3>
                <p className="text-[0.96rem] leading-[1.7] text-[#4A5262]">
                  {primaryService.shortDescription}
                </p>
              </div>

              {/* Why Relevant */}
              <div className="space-y-2.5">
                <h4 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#101C34]">
                  Why this service may be relevant
                </h4>
                <ul className="space-y-2">
                  {evaluation.whyRelevant.map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#111111]/85"
                    >
                      <Check
                        size={15}
                        className="text-[#101C34] shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Key Considerations & Further Assessment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[#101C34]/10">
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#101C34]">
                    Key considerations
                  </h4>
                  <ul className="space-y-2 text-[0.86rem] leading-relaxed text-[#4A5262]">
                    {evaluation.keyConsiderations.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 w-1 h-1 rounded-full bg-[#101C34]/50 shrink-0"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#101C34]">
                    Areas requiring further assessment
                  </h4>
                  <ul className="space-y-2 text-[0.86rem] leading-relaxed text-[#4A5262]">
                    {evaluation.furtherAssessmentAreas.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Info
                          size={14}
                          className="text-[#101C34]/65 shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Primary & Secondary Actions */}
              <div className="pt-5 border-t border-[#101C34]/10 flex flex-col sm:flex-row sm:items-center gap-3.5">
                <MagneticButton
                  type="button"
                  variant="yellow"
                  onClick={onDiscussOptions}
                  className="w-full sm:w-auto"
                >
                  Discuss My Visa Options
                </MagneticButton>

                <Link
                  to={primaryService.servicePageUrl}
                  onClick={() => handleServiceLinkClick(primaryService.id)}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 text-[0.9rem] font-semibold text-[#101C34] border border-[#101C34]/25 hover:border-[#101C34] rounded-[2px] transition-colors"
                >
                  <span>View Full Visa Guide</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </article>
      ) : (
        /* Individualized Consultation Recommended Fallback */
        <article className="bg-white border border-[#101C34]/15 rounded-[2px] p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="space-y-3 border-b border-[#101C34]/10 pb-6">
            <p className="type-label text-[#4A5262]">
              Individualized Assessment Recommended
            </p>
            <h3 className="text-[1.6rem] sm:text-[2rem] font-normal tracking-[-0.02em] leading-[1.15] text-[#101C34]">
              Let&apos;s find the right option together.
            </h3>
            <p className="text-[0.98rem] leading-[1.7] text-[#4A5262] max-w-3xl">
              {evaluation.rationaleSummary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#101C34]">
                Key considerations
              </h4>
              <ul className="space-y-2 text-sm leading-relaxed text-[#4A5262]">
                {evaluation.keyConsiderations.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 w-1 h-1 rounded-full bg-[#101C34]/50 shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-semibold tracking-[0.14em] uppercase text-[#101C34]">
                What an Expath consultant will review
              </h4>
              <ul className="space-y-2 text-sm leading-relaxed text-[#4A5262]">
                {evaluation.furtherAssessmentAreas.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Info
                      size={14}
                      className="text-[#101C34]/65 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-5 border-t border-[#101C34]/10 flex flex-col sm:flex-row sm:items-center gap-3.5">
            <MagneticButton
              type="button"
              variant="yellow"
              onClick={onDiscussOptions}
              className="w-full sm:w-auto"
            >
              Discuss My Visa Options
            </MagneticButton>
            <Link
              to="/services"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 text-[0.9rem] font-semibold text-[#101C34] border border-[#101C34]/25 hover:border-[#101C34] rounded-[2px] transition-colors"
            >
              <span>Browse All Visa Guides</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </article>
      )}

      {/* Relevant Alternative Services (max 2, only when genuinely applicable) */}
      {alternatives.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="type-label text-[#101C34] font-semibold">
              Other Services Worth Discussing
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {alternatives.map(({ service, reason }) => (
              <div
                key={service.id}
                className="bg-white border border-[#101C34]/12 rounded-[2px] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4A5262]">
                    {service.code}
                  </p>
                  <h4 className="text-lg font-medium text-[#101C34] leading-snug">
                    {service.officialName}
                  </h4>
                  <p className="text-sm leading-relaxed text-[#4A5262]">
                    {reason}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#101C34]/10">
                  <Link
                    to={service.servicePageUrl}
                    onClick={() => handleServiceLinkClick(service.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101C34] editorial-link min-h-[44px]"
                  >
                    <span>View Full Visa Guide</span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
