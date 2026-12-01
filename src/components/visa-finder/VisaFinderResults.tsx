import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { trackVisaFinderEvent } from '../../lib/analytics';
import type { VisaFinderEvaluation } from '../../lib/visaFinderRules';
import { VisaFinderAnswerSummary } from './VisaFinderAnswerSummary';
import { VisaFinderServiceRecommendation } from './VisaFinderServiceRecommendation';

interface VisaFinderResultsProps {
  evaluation: VisaFinderEvaluation;
  onDiscussOptions: () => void;
  onEditAnswers: (stepIndex?: number) => void;
  onStartOver: () => void;
}

export function VisaFinderResults({
  evaluation,
  onDiscussOptions,
  onEditAnswers,
  onStartOver,
}: VisaFinderResultsProps) {
  const prefersReducedMotion = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const lastTrackedKeyRef = useRef<string>('');

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });

    const key = `${evaluation.purpose}|${evaluation.primaryService?.id ?? 'consultation'}|${evaluation.outcomeType}`;
    if (lastTrackedKeyRef.current !== key) {
      lastTrackedKeyRef.current = key;
      trackVisaFinderEvent('visa_finder_result_view', {
        page_path: '/visa-finder',
        purpose_category: evaluation.purpose,
        service_slug: evaluation.primaryService?.id ?? 'consultation',
        outcome_type: evaluation.outcomeType,
      });
    }
  }, [evaluation]);

  return (
    <motion.div
      role="region"
      aria-live="polite"
      aria-labelledby="vf-results-heading"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
      className="space-y-8"
    >
      {/* Results Introduction */}
      <div className="max-w-3xl space-y-2.5">
        <p className="type-label text-[#4A5262]">Preliminary Assessment</p>
        <h2
          id="vf-results-heading"
          ref={headingRef}
          tabIndex={-1}
          className="text-[1.9rem] sm:text-[2.45rem] font-normal tracking-[-0.025em] leading-[1.08] text-[#101C34] focus:outline-none"
        >
          {evaluation.heading}
        </h2>
        <p className="text-[0.98rem] leading-[1.7] text-[#4A5262]">
          {evaluation.subheading}
        </p>
      </div>

      {/* Primary Service & Relevant Alternatives */}
      <VisaFinderServiceRecommendation
        evaluation={evaluation}
        onDiscussOptions={onDiscussOptions}
      />

      {/* Compact Response Summary & Disclaimer */}
      <VisaFinderAnswerSummary
        answeredSummary={evaluation.answeredSummary}
        onEditAnswers={onEditAnswers}
        onStartOver={onStartOver}
      />
    </motion.div>
  );
}
