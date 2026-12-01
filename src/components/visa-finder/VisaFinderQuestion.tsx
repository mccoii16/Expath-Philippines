import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import type { VisaFinderIconKey } from '../../lib/visaFinderQuestions';
import { VisaFinderAnswerOption } from './VisaFinderAnswerOption';

export interface QuestionDisplayOption {
  value: string;
  label: string;
  description?: string;
  icon?: VisaFinderIconKey;
}

interface VisaFinderQuestionProps {
  stepKey: string;
  prompt: string;
  helperText?: string;
  options: QuestionDisplayOption[];
  selectedValue?: string;
  onSelect: (value: string) => void;
  onBack?: () => void;
  onContinue: () => void;
  onReset?: () => void;
  canGoBack: boolean;
  isLastStep: boolean;
  validationError?: string | null;
  shouldFocusHeading?: boolean;
}

export function VisaFinderQuestion({
  stepKey,
  prompt,
  helperText,
  options,
  selectedValue,
  onSelect,
  onBack,
  onContinue,
  onReset,
  canGoBack,
  isLastStep,
  validationError,
  shouldFocusHeading = false,
}: VisaFinderQuestionProps) {
  const headingRef = useRef<HTMLLegendElement | null>(null);

  useEffect(() => {
    if (shouldFocusHeading && headingRef.current) {
      headingRef.current.focus({ preventScroll: true });
    }
  }, [stepKey, shouldFocusHeading]);

  const isAnswered = Boolean(selectedValue && selectedValue.length > 0);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onContinue();
      }}
      noValidate
      className="space-y-6"
    >
      <fieldset className="space-y-5">
        <legend
          ref={headingRef}
          tabIndex={-1}
          className="text-[1.4rem] sm:text-[1.7rem] font-normal tracking-[-0.02em] leading-[1.2] text-[#101C34] focus:outline-none"
        >
          {prompt}
        </legend>

        {helperText ? (
          <p className="text-sm leading-relaxed text-[#4A5262] -mt-2 max-w-2xl">
            {helperText}
          </p>
        ) : null}

        <div
          role="radiogroup"
          aria-label={prompt}
          className="space-y-2.5 pt-1"
        >
          {options.map((option) => (
            <VisaFinderAnswerOption
              key={option.value}
              id={`vf-${stepKey}-${option.value}`}
              name={`vf-${stepKey}`}
              value={option.value}
              label={option.label}
              description={option.description}
              icon={option.icon}
              selected={selectedValue === option.value}
              onSelect={onSelect}
            />
          ))}
        </div>
      </fieldset>

      {validationError ? (
        <p role="alert" className="text-xs font-medium text-[#B91C1C]">
          {validationError}
        </p>
      ) : null}

      <div className="pt-4 border-t border-[#101C34]/12 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {canGoBack && onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 text-sm font-medium text-[#101C34] border border-[#101C34]/20 hover:border-[#101C34] rounded-[2px] transition-colors cursor-pointer"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Back</span>
            </button>
          ) : null}

          {onReset && canGoBack ? (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs font-medium text-[#4A5262] hover:text-[#101C34] transition-colors cursor-pointer"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Start over</span>
            </button>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={!isAnswered}
          className={`inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3 text-[0.9rem] font-semibold tracking-[0.015em] rounded-[2px] transition-colors duration-200 ${
            isAnswered
              ? 'bg-[#F5C400] text-[#101C34] hover:bg-[#E0B200] cursor-pointer'
              : 'bg-[#101C34]/12 text-[#4A5262]/60 cursor-not-allowed'
          }`}
        >
          <span>{isLastStep ? 'View Guidance' : 'Continue'}</span>
          <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
