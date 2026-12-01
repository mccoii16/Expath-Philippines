import { Pencil, RotateCcw } from 'lucide-react';
import {
  VISA_FINDER_DISCLAIMER,
  type VisaFinderAnsweredItem,
} from '../../lib/visaFinderRules';

interface VisaFinderAnswerSummaryProps {
  answeredSummary: VisaFinderAnsweredItem[];
  onEditAnswers: (stepIndex?: number) => void;
  onStartOver: () => void;
}

export function VisaFinderAnswerSummary({
  answeredSummary,
  onEditAnswers,
  onStartOver,
}: VisaFinderAnswerSummaryProps) {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#101C34]/12 rounded-[2px] p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#101C34]/10">
          <h3 className="type-label text-[#101C34] font-semibold">
            Summary of Your Responses
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onEditAnswers()}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-xs font-semibold text-[#101C34] border border-[#101C34]/20 hover:border-[#101C34] rounded-[2px] transition-colors cursor-pointer"
            >
              <Pencil size={13} aria-hidden="true" />
              <span>Edit Answers</span>
            </button>
            <button
              type="button"
              onClick={onStartOver}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 text-xs font-medium text-[#4A5262] hover:text-[#101C34] transition-colors cursor-pointer"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Start Over</span>
            </button>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4 text-sm">
          {answeredSummary.map((item, idx) => (
            <div key={item.questionId} className="space-y-0.5">
              <dt className="text-xs text-[#4A5262]">{item.questionLabel}</dt>
              <dd className="font-medium text-[#101C34]">
                <button
                  type="button"
                  onClick={() => onEditAnswers(idx)}
                  className="text-left hover:underline underline-offset-4 cursor-pointer"
                >
                  {item.answerLabel}
                </button>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Prominent Accessible Preliminary Guidance Disclaimer */}
      <div
        role="note"
        aria-label="Preliminary guidance disclaimer"
        className="bg-[#EAE7DF]/70 border border-[#101C34]/15 rounded-[2px] p-5 sm:p-6"
      >
        <p className="text-xs sm:text-[0.84rem] leading-relaxed text-[#101C34]/85">
          <strong className="font-semibold text-[#101C34]">
            Important notice:{' '}
          </strong>
          {VISA_FINDER_DISCLAIMER}
        </p>
      </div>
    </div>
  );
}
