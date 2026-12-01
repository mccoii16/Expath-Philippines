import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Check, RotateCcw } from 'lucide-react';
import {
  VISA_FINDER_PURPOSE_OPTIONS,
  getPurposeOption,
  type VisaFinderAnswers,
  type VisaFinderPurposeId,
  type VisaFinderQuestionConfig,
  type VisaFinderQuestionId,
} from '../../lib/visaFinderQuestions';
import { buildAnsweredSummary } from '../../lib/visaFinderRules';
import { VisaFinderProgress } from './VisaFinderProgress';
import { VisaFinderQuestion } from './VisaFinderQuestion';

interface VisaFinderQuestionnaireProps {
  stepIndex: number; // 0 = primary purpose, 1..N = pathway follow-up questions
  answers: VisaFinderAnswers;
  activeQuestions: VisaFinderQuestionConfig[];
  validationError: string | null;
  hasInteracted: boolean;
  onSelectPurpose: (purpose: VisaFinderPurposeId) => void;
  onSelectAnswer: (questionId: VisaFinderQuestionId, value: string) => void;
  onBack: () => void;
  onContinue: () => void;
  onJumpToStep: (targetIndex: number) => void;
  onReset: () => void;
  onConsultationShortcut: () => void;
}

export function VisaFinderQuestionnaire({
  stepIndex,
  answers,
  activeQuestions,
  validationError,
  hasInteracted,
  onSelectPurpose,
  onSelectAnswer,
  onBack,
  onContinue,
  onJumpToStep,
  onReset,
  onConsultationShortcut,
}: VisaFinderQuestionnaireProps) {
  const prefersReducedMotion = useReducedMotion();

  const isPurposeStep = stepIndex === 0;
  const currentQuestion = !isPurposeStep
    ? activeQuestions[stepIndex - 1]
    : undefined;

  // Total steps = 1 (purpose) + activeQuestions.length (default estimate 5 before purpose chosen)
  const totalSteps = answers.purpose ? 1 + activeQuestions.length : 5;
  const currentStepNumber = stepIndex + 1;
  const isLastStep = Boolean(
    answers.purpose && stepIndex >= activeQuestions.length
  );

  const selectedPurposeOption = getPurposeOption(answers.purpose);
  const completedSummary = buildAnsweredSummary(answers);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Primary Questionnaire Workspace */}
      <div className="lg:col-span-8 bg-white border border-[#101C34]/12 rounded-[2px] p-6 sm:p-8 lg:p-10">
        <div className="pb-6 mb-6 border-b border-[#101C34]/10">
          <VisaFinderProgress
            currentStep={currentStepNumber}
            totalSteps={totalSteps}
            pathwayLabel={selectedPurposeOption?.label}
          />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={isPurposeStep ? 'step-purpose' : `step-${currentQuestion?.id}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          >
            {isPurposeStep ? (
              <VisaFinderQuestion
                stepKey="purpose"
                prompt="What would you like to do in the Philippines?"
                helperText="Select the option that best reflects your primary goal. Subsequent questions adapt to your selection."
                options={VISA_FINDER_PURPOSE_OPTIONS.map((opt) => ({
                  value: opt.id,
                  label: opt.label,
                  description: opt.description,
                  icon: opt.icon,
                }))}
                selectedValue={answers.purpose}
                onSelect={(val) =>
                  onSelectPurpose(val as VisaFinderPurposeId)
                }
                onContinue={onContinue}
                canGoBack={false}
                isLastStep={false}
                validationError={validationError}
                shouldFocusHeading={hasInteracted}
              />
            ) : currentQuestion ? (
              <VisaFinderQuestion
                stepKey={currentQuestion.id}
                prompt={currentQuestion.prompt}
                helperText={currentQuestion.helperText}
                options={currentQuestion.options}
                selectedValue={answers[currentQuestion.id]}
                onSelect={(val) => onSelectAnswer(currentQuestion.id, val)}
                onBack={onBack}
                onContinue={onContinue}
                onReset={onReset}
                canGoBack={true}
                isLastStep={isLastStep}
                validationError={validationError}
                shouldFocusHeading={hasInteracted}
              />
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Restrained Desktop Supporting Rail */}
      <aside
        aria-label="Visa Finder progress summary"
        className="lg:col-span-4 lg:sticky lg:top-28 space-y-6"
      >
        <div className="bg-white border border-[#101C34]/12 rounded-[2px] p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#101C34]/10">
            <p className="type-label text-[#101C34] font-semibold">
              Your Session
            </p>
            {completedSummary.length > 0 ? (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 text-xs text-[#4A5262] hover:text-[#101C34] transition-colors cursor-pointer"
              >
                <RotateCcw size={12} aria-hidden="true" />
                <span>Reset</span>
              </button>
            ) : null}
          </div>

          {selectedPurposeOption ? (
            <div className="space-y-1">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#4A5262]">
                Selected Path
              </p>
              <p className="text-sm font-semibold text-[#101C34]">
                {selectedPurposeOption.label}
              </p>
            </div>
          ) : (
            <p className="text-sm leading-relaxed text-[#4A5262]">
              Select your primary goal to begin. Only questions relevant to your
              pathway will be asked.
            </p>
          )}

          {completedSummary.length > 0 ? (
            <div className="space-y-2.5 pt-2 border-t border-[#101C34]/10">
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#4A5262]">
                Completed Steps
              </p>
              <ol className="space-y-2">
                {completedSummary.map((item, idx) => (
                  <li key={item.questionId}>
                    <button
                      type="button"
                      onClick={() => onJumpToStep(idx)}
                      className="w-full text-left group flex items-start gap-2.5 py-1.5 px-2 -mx-2 rounded-[2px] hover:bg-[#F6F5F0] transition-colors cursor-pointer"
                    >
                      <span className="mt-0.5 w-4 h-4 rounded-[2px] bg-[#101C34]/10 text-[#101C34] flex items-center justify-center shrink-0">
                        <Check size={10} strokeWidth={2.5} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11px] text-[#4A5262]">
                          {item.questionLabel}
                        </span>
                        <span className="block text-xs font-medium text-[#101C34] group-hover:underline truncate">
                          {item.answerLabel}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </div>

        {/* Discreet Consultation Shortcut */}
        <div className="bg-[#101C34] text-white rounded-[2px] p-6 space-y-3.5">
          <p className="type-label text-[#F5C400]">Need Direct Advice?</p>
          <p className="text-sm leading-relaxed text-white/80">
            Prefer to speak directly with our Cebu consultancy team about a
            complex or time-sensitive case?
          </p>
          <button
            type="button"
            onClick={onConsultationShortcut}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-[#F5C400] transition-colors editorial-link cursor-pointer min-h-[44px]"
          >
            <span>Speak with an Expath consultant</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </div>
      </aside>
    </div>
  );
}
