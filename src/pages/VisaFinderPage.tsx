import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { trackVisaFinderEvent } from '../lib/analytics';
import {
  parseVisaFinderPurposeParam,
  type VisaFinderAnswers,
  type VisaFinderPurposeId,
  type VisaFinderQuestionId,
} from '../lib/visaFinderQuestions';
import {
  evaluateVisaFinder,
  getActiveQuestions,
  isQuestionAnswered,
  pruneIrrelevantAnswers,
  type VisaFinderEvaluation,
} from '../lib/visaFinderRules';
import { VISA_FINDER_SERVICE_LIST } from '../lib/visaFinderServiceConfig';
import { VisaFinderConsultation } from '../components/visa-finder/VisaFinderConsultation';
import { VisaFinderIntroduction } from '../components/visa-finder/VisaFinderIntroduction';
import { VisaFinderQuestionnaire } from '../components/visa-finder/VisaFinderQuestionnaire';
import { VisaFinderResults } from '../components/visa-finder/VisaFinderResults';

const SESSION_STORAGE_KEY = 'expath_visa_finder_state_v1';

interface PersistedFinderState {
  answers: VisaFinderAnswers;
  stepIndex: number;
  showResults: boolean;
}

function loadSessionState(): PersistedFinderState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedFinderState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.answers) return null;
    const pruned = pruneIrrelevantAnswers(parsed.answers);
    const active = getActiveQuestions(pruned);
    const maxStep = pruned.purpose ? active.length : 0;
    const stepIndex =
      typeof parsed.stepIndex === 'number' && parsed.stepIndex >= 0
        ? Math.min(parsed.stepIndex, maxStep)
        : 0;
    const allAnswered =
      Boolean(pruned.purpose) &&
      active.every((q) => isQuestionAnswered(pruned, q.id));

    return {
      answers: pruned,
      stepIndex,
      showResults: Boolean(parsed.showResults) && allAnswered,
    };
  } catch {
    return null;
  }
}

function saveSessionState(state: PersistedFinderState): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function clearSessionState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function VisaFinderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawPurposeParam = searchParams.get('purpose');
  const validatedUrlPurpose = parseVisaFinderPurposeParam(rawPurposeParam);

  const [state, setState] = useState<PersistedFinderState>(() => {
    if (validatedUrlPurpose) {
      return {
        answers: { purpose: validatedUrlPurpose },
        stepIndex: 1,
        showResults: false,
      };
    }
    return (
      loadSessionState() ?? {
        answers: {},
        stepIndex: 0,
        showResults: false,
      }
    );
  });

  const [validationError, setValidationError] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const startedTrackedRef = useRef<boolean>(Boolean(validatedUrlPurpose));
  const openTrackedRef = useRef<boolean>(false);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  // React to valid ?purpose= changes (e.g. clicking a homepage shortcut while already mounted)
  useEffect(() => {
    if (!validatedUrlPurpose) return;
    setState((prev) => {
      if (prev.answers.purpose === validatedUrlPurpose && prev.stepIndex >= 1) {
        return prev;
      }
      return {
        answers: { purpose: validatedUrlPurpose },
        stepIndex: 1,
        showResults: false,
      };
    });
    setValidationError(null);
  }, [validatedUrlPurpose]);

  // Persist non-sensitive session progress locally in browser sessionStorage only
  useEffect(() => {
    if (state.answers.purpose) {
      saveSessionState(state);
    } else {
      clearSessionState();
    }
  }, [state]);

  // Lightweight privacy-safe open event
  useEffect(() => {
    if (openTrackedRef.current) return;
    openTrackedRef.current = true;
    trackVisaFinderEvent('visa_finder_open', {
      page_path: '/visa-finder',
      entry_source: validatedUrlPurpose ? 'url_param' : 'direct',
      purpose_category: validatedUrlPurpose ?? undefined,
    });
    if (validatedUrlPurpose) {
      trackVisaFinderEvent('visa_finder_start', {
        page_path: '/visa-finder',
        entry_source: 'url_param',
        purpose_category: validatedUrlPurpose,
      });
    }
  }, [validatedUrlPurpose]);

  const activeQuestions = useMemo(
    () => getActiveQuestions(state.answers),
    [state.answers]
  );

  const evaluation: VisaFinderEvaluation | null = useMemo(() => {
    if (!state.showResults || !state.answers.purpose) return null;
    return evaluateVisaFinder(state.answers);
  }, [state.showResults, state.answers]);

  const scrollToWorkspaceTop = () => {
    if (workspaceRef.current) {
      const top =
        workspaceRef.current.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
      });
    }
  };

  const handleSelectPurpose = (purpose: VisaFinderPurposeId) => {
    setHasInteracted(true);
    setValidationError(null);
    setState((prev) => {
      const nextAnswers = pruneIrrelevantAnswers({
        ...prev.answers,
        purpose,
      });
      return {
        answers: nextAnswers,
        stepIndex: 0,
        showResults: false,
      };
    });
  };

  const handleSelectAnswer = (
    questionId: VisaFinderQuestionId,
    value: string
  ) => {
    setHasInteracted(true);
    setValidationError(null);
    setState((prev) => {
      const merged: VisaFinderAnswers = {
        ...prev.answers,
        [questionId]: value,
      };
      // Automatically prune downstream answers that are no longer visible/relevant
      const pruned = pruneIrrelevantAnswers(merged);
      const nextActive = getActiveQuestions(pruned);
      const clampedStep = Math.min(prev.stepIndex, Math.max(1, nextActive.length));
      return {
        answers: pruned,
        stepIndex: clampedStep,
        showResults: false,
      };
    });
  };

  const handleContinue = () => {
    setHasInteracted(true);

    if (state.stepIndex === 0) {
      if (!state.answers.purpose) {
        setValidationError('Please choose an option to continue.');
        return;
      }
      if (!startedTrackedRef.current) {
        startedTrackedRef.current = true;
        trackVisaFinderEvent('visa_finder_start', {
          page_path: '/visa-finder',
          entry_source: 'direct',
          purpose_category: state.answers.purpose,
        });
      }
      trackVisaFinderEvent('visa_finder_step_complete', {
        page_path: '/visa-finder',
        purpose_category: state.answers.purpose,
        step_number: 1,
      });
      setValidationError(null);
      setState((prev) => ({
        ...prev,
        stepIndex: 1,
        showResults: false,
      }));
      return;
    }

    const currentQuestion = activeQuestions[state.stepIndex - 1];
    if (!currentQuestion) return;

    if (
      currentQuestion.required &&
      !isQuestionAnswered(state.answers, currentQuestion.id)
    ) {
      setValidationError('Please select the option that best matches your situation.');
      return;
    }

    setValidationError(null);
    trackVisaFinderEvent('visa_finder_step_complete', {
      page_path: '/visa-finder',
      purpose_category: state.answers.purpose,
      step_number: state.stepIndex + 1,
    });

    if (state.stepIndex < activeQuestions.length) {
      setState((prev) => ({
        ...prev,
        stepIndex: prev.stepIndex + 1,
      }));
      return;
    }

    // Completed final step -> show immediate deterministic results (no artificial spinner)
    const computed = evaluateVisaFinder(state.answers);
    trackVisaFinderEvent('visa_finder_complete', {
      page_path: '/visa-finder',
      purpose_category: computed.purpose,
      service_slug: computed.primaryService?.id ?? 'consultation',
      outcome_type: computed.outcomeType,
    });

    // Keep clean public URL without encoding user answers into query string
    if (searchParams.has('purpose')) {
      setSearchParams({}, { replace: true });
    }

    setState((prev) => ({
      ...prev,
      showResults: true,
    }));
    scrollToWorkspaceTop();
  };

  const handleBack = () => {
    setHasInteracted(true);
    setValidationError(null);
    setState((prev) => ({
      ...prev,
      stepIndex: Math.max(0, prev.stepIndex - 1),
      showResults: false,
    }));
  };

  const handleJumpToStep = (targetIndex: number) => {
    setHasInteracted(true);
    setValidationError(null);
    const maxStep = state.answers.purpose ? activeQuestions.length : 0;
    setState((prev) => ({
      ...prev,
      stepIndex: Math.max(0, Math.min(targetIndex, maxStep)),
      showResults: false,
    }));
    scrollToWorkspaceTop();
  };

  const handleEditAnswers = (targetIndex?: number) => {
    setHasInteracted(true);
    setValidationError(null);
    const maxStep = state.answers.purpose ? activeQuestions.length : 0;
    const nextStep =
      typeof targetIndex === 'number'
        ? Math.max(0, Math.min(targetIndex, maxStep))
        : Math.max(1, maxStep);
    setState((prev) => ({
      ...prev,
      stepIndex: nextStep,
      showResults: false,
    }));
    scrollToWorkspaceTop();
  };

  const handleReset = () => {
    setHasInteracted(true);
    setValidationError(null);
    startedTrackedRef.current = false;
    clearSessionState();
    if (searchParams.has('purpose')) {
      setSearchParams({}, { replace: true });
    }
    setState({
      answers: {},
      stepIndex: 0,
      showResults: false,
    });
    scrollToWorkspaceTop();
  };

  const scrollToConsultation = () => {
    trackVisaFinderEvent('visa_finder_consultation_click', {
      page_path: '/visa-finder',
      purpose_category: evaluation?.purpose ?? state.answers.purpose,
      service_slug: evaluation?.primaryService?.id ?? 'consultation',
      outcome_type: evaluation?.outcomeType,
    });

    const el = document.getElementById('visa-finder-consultation');
    if (el) {
      el.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'auto'
          : 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <div className="bg-[#F6F5F0]">
      {/* Compact Warm Off-White Intro */}
      <VisaFinderIntroduction />

      {/* Main Interactive Questionnaire OR Immediate Results State */}
      <section
        ref={workspaceRef}
        aria-label="Philippine Visa Finder workspace"
        className="py-10 sm:py-14 lg:py-16"
      >
        <div className="editorial-container">
          {state.showResults && evaluation ? (
            <VisaFinderResults
              evaluation={evaluation}
              onDiscussOptions={scrollToConsultation}
              onEditAnswers={handleEditAnswers}
              onStartOver={handleReset}
            />
          ) : (
            <VisaFinderQuestionnaire
              stepIndex={state.stepIndex}
              answers={state.answers}
              activeQuestions={activeQuestions}
              validationError={validationError}
              hasInteracted={hasInteracted}
              onSelectPurpose={handleSelectPurpose}
              onSelectAnswer={handleSelectAnswer}
              onBack={handleBack}
              onContinue={handleContinue}
              onJumpToStep={handleJumpToStep}
              onReset={handleReset}
              onConsultationShortcut={scrollToConsultation}
            />
          )}
        </div>
      </section>

      {/* Consultation Form Anchor (Existing Consultation Workflow + Opt-In Sharing) */}
      <VisaFinderConsultation evaluation={evaluation} />

      {/* Crawlable SEO Overview of Supported Philippine Immigration Services */}
      <section
        aria-labelledby="vf-supported-services-heading"
        className="bg-white py-16 sm:py-24 border-t border-[#101C34]/10"
      >
        <div className="editorial-container space-y-10">
          <div className="max-w-2xl space-y-3">
            <p className="type-label text-[#4A5262]">
              Supported Immigration Services
            </p>
            <h2
              id="vf-supported-services-heading"
              className="type-subhead text-[#101C34] font-normal"
            >
              Philippine visa &amp; Bureau of Immigration pathways covered by
              this guide.
            </h2>
            <p className="text-sm sm:text-[0.96rem] leading-relaxed text-[#4A5262]">
              Expath Philippines is an official PRA Accredited Marketer and Cebu
              immigration consultancy. Explore complete guides for each
              supported pathway below.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {VISA_FINDER_SERVICE_LIST.map((service) => (
              <Link
                key={service.id}
                to={service.servicePageUrl}
                className="group bg-[#F6F5F0]/70 hover:bg-[#F6F5F0] border border-[#101C34]/12 hover:border-[#101C34]/35 rounded-[2px] p-6 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[#4A5262]">
                    {service.code}
                  </p>
                  <h3 className="text-base font-semibold text-[#101C34] group-hover:underline underline-offset-4">
                    {service.officialName}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#4A5262]">
                    {service.shortDescription}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#101C34]">
                  <span>View full guide</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
