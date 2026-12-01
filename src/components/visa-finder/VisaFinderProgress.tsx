import { motion, useReducedMotion } from 'motion/react';

interface VisaFinderProgressProps {
  currentStep: number;
  totalSteps: number;
  pathwayLabel?: string;
}

export function VisaFinderProgress({
  currentStep,
  totalSteps,
  pathwayLabel,
}: VisaFinderProgressProps) {
  const prefersReducedMotion = useReducedMotion();
  const safeTotal = Math.max(1, totalSteps);
  const safeCurrent = Math.min(Math.max(1, currentStep), safeTotal);
  const percent = Math.round((safeCurrent / safeTotal) * 100);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
        <span className="font-semibold tracking-[0.14em] uppercase text-[#101C34] tabular-nums">
          Step {String(safeCurrent).padStart(2, '0')} of{' '}
          {String(safeTotal).padStart(2, '0')}
        </span>
        {pathwayLabel ? (
          <span className="text-[#4A5262] truncate max-w-[260px]">
            {pathwayLabel}
          </span>
        ) : (
          <span className="text-[#4A5262] tabular-nums">{percent}%</span>
        )}
      </div>

      <div
        role="progressbar"
        aria-label="Questionnaire progress"
        aria-valuemin={1}
        aria-valuemax={safeTotal}
        aria-valuenow={safeCurrent}
        aria-valuetext={`Step ${safeCurrent} of ${safeTotal}`}
        className="w-full h-[3px] bg-[#101C34]/12 overflow-hidden"
      >
        <motion.div
          className="h-full bg-[#101C34]"
          initial={false}
          animate={{ width: `${percent}%` }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.36, ease: [0.16, 1, 0.3, 1] }
          }
        />
      </div>
    </div>
  );
}
