import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, AlertCircle, Loader2, Mail, Phone } from 'lucide-react';
import { COMPANY_INFO } from '../data/brand';
import {
  CONSULTATION_SERVICE_OPTIONS,
  mapSlugToServiceOption,
  validateConsultationInput,
  type ConsultationFieldErrors,
  type ConsultationPayload,
} from '../lib/formValidation';
import { getCurrentSubmissionAttribution } from '../lib/attribution';
import { submitPublicInquiry } from '../lib/crmService';
import { trackVisaFinderInquiryConversion } from '../lib/analytics';
import type { VisaFinderEvaluation } from '../lib/visaFinderRules';
import type { VisaFinderInquiryMetadata } from '../lib/visaFinderInquiry';
import { MagneticButton } from './MagneticButton';

interface ConsultationFormProps {
  defaultService?: string;
  theme?: 'dark' | 'light';
  idPrefix?: string;
  visaFinderContext?: VisaFinderEvaluation;
}

interface SubmissionSuccess {
  referenceId: string;
  message: string;
  forwarded: boolean;
}

export function ConsultationForm({
  defaultService = '',
  theme = 'dark',
  idPrefix = 'consultation',
  visaFinderContext,
}: ConsultationFormProps) {
  const mappedInitial = mapSlugToServiceOption(defaultService) || defaultService;

  const [values, setValues] = useState<ConsultationPayload>({
    fullName: '',
    email: '',
    phone: '',
    nationality: '',
    service: mappedInitial,
    currentLocation: '',
    message: '',
    consent: false,
  });

  const [shareVisaFinderAnswers, setShareVisaFinderAnswers] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<ConsultationFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SubmissionSuccess | null>(null);

  useEffect(() => {
    const resolved = mapSlugToServiceOption(defaultService) || defaultService;
    if (resolved) {
      setValues((prev) => ({ ...prev, service: resolved }));
    }
  }, [defaultService]);

  const isDark = theme === 'dark';
  const labelClass = isDark
    ? 'block text-xs font-medium tracking-[0.12em] uppercase text-white/75 mb-2'
    : 'block text-xs font-medium tracking-[0.12em] uppercase text-[#4A5262] mb-2';

  const inputBase = isDark
    ? 'w-full bg-white/[0.04] border-b border-white/25 px-0 py-3 text-[0.98rem] text-white placeholder:text-white/35 focus:border-[#F5C400] focus:outline-none transition-colors'
    : 'w-full bg-transparent border-b border-[#101C34]/25 px-0 py-3 text-[0.98rem] text-[#111111] placeholder:text-[#4A5262]/60 focus:border-[#101C34] focus:outline-none transition-colors';

  const selectClass = isDark
    ? 'w-full bg-[#101C34] border-b border-white/25 px-0 py-3 text-[0.98rem] text-white focus:border-[#F5C400] focus:outline-none transition-colors'
    : 'w-full bg-[#F6F5F0] border-b border-[#101C34]/25 px-0 py-3 text-[0.98rem] text-[#111111] focus:border-[#101C34] focus:outline-none transition-colors';

  const errorTextClass = isDark
    ? 'mt-1.5 text-xs text-[#FFD166]'
    : 'mt-1.5 text-xs text-[#B91C1C]';

  const updateField = <K extends keyof ConsultationPayload>(
    key: K,
    value: ConsultationPayload[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (serverError) setServerError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    if (honeypot.trim().length > 0) {
      return;
    }

    const validation = validateConsultationInput(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      const baseAttribution = getCurrentSubmissionAttribution();
      const attribution = visaFinderContext
        ? {
            ...baseAttribution,
            leadSource: baseAttribution.utmSource
              ? baseAttribution.leadSource
              : 'Visa Finder',
            submissionPage: '/visa-finder',
          }
        : baseAttribution;

      const visaFinderPayload: VisaFinderInquiryMetadata | null = visaFinderContext
        ? {
            inquirySource: 'visa_finder',
            sourcePage: '/visa-finder',
            selectedPurpose: visaFinderContext.purpose,
            selectedPurposeLabel: visaFinderContext.purposeLabel,
            recommendedService:
              visaFinderContext.primaryService?.officialName ?? '',
            alternativeServices: visaFinderContext.alternatives.map(
              (a) => a.service.shortTitle
            ),
            questionnaireVersion: visaFinderContext.questionnaireVersion,
            answersShared: shareVisaFinderAnswers,
            submittedAnswers: shareVisaFinderAnswers
              ? visaFinderContext.answeredSummary.map(
                  (item) => `${item.questionLabel}: ${item.answerLabel}`
                )
              : [],
            assessmentFlags: visaFinderContext.assessmentFlags,
            recommendationRationale: visaFinderContext.rationaleSummary,
            submissionTimestamp: new Date().toISOString(),
          }
        : null;

      let referenceId = `EXP-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;
      let responseMessage =
        'Your consultation request has been securely logged with Expath Philippines. Our Cebu team will review your inquiry and follow up promptly.';
      let forwarded = false;
      let isDuplicate = false;

      // Validate, rate-limit, deduplicate, and optionally mirror via Express API when available
      try {
        const response = await fetch('/api/consultations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...validation.sanitized,
            leadSource: attribution.leadSource,
            submissionPage: attribution.submissionPage,
            ...(visaFinderPayload ? { visaFinder: visaFinderPayload } : {}),
            companyWebsite: honeypot,
          }),
        });

        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await response.json();
          if (!response.ok || !data.ok) {
            if (data.errors) setErrors(data.errors);
            setServerError(
              data.message ||
                'Unable to send your consultation request. Please email inquiry@expathph.com directly.'
            );
            return;
          }
          if (data.referenceId) referenceId = data.referenceId;
          if (data.message) responseMessage = data.message;
          forwarded = Boolean(data.forwarded);
          isDuplicate = Boolean(data.duplicate);
        }
      } catch {
        // On static SPA hosting without Express API (e.g. Vercel static), continue directly to Firestore persistence
      }

      if (!isDuplicate) {
        await submitPublicInquiry({
          referenceId,
          ...validation.sanitized,
          attribution,
          visaFinder: visaFinderPayload,
        });
      }

      if (visaFinderContext) {
        trackVisaFinderInquiryConversion(referenceId, {
          purpose_category: visaFinderContext.purpose,
          service_slug: visaFinderContext.primaryService?.id ?? 'consultation',
          outcome_type: visaFinderContext.outcomeType,
        });
      }

      setSuccess({
        referenceId,
        message: responseMessage,
        forwarded,
      });
      setErrors({});
    } catch {
      setServerError(
        'A connection error prevented saving your consultation inquiry. Please retry or reach Expath directly at inquiry@expathph.com.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`p-8 sm:p-10 border ${
          isDark
            ? 'border-white/15 bg-white/[0.04] text-white'
            : 'border-[#101C34]/15 bg-white text-[#101C34]'
        }`}
      >
        <div className="flex items-start gap-4">
          <CheckCircle2
            size={26}
            className="text-[#F5C400] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-4">
            <p className="type-label text-[#F5C400]">
              Inquiry Logged · Ref {success.referenceId}
            </p>
            <h3 className="text-2xl font-medium tracking-tight">
              Thank you, {values.fullName}.
            </h3>
            <p
              className={`text-[0.98rem] leading-relaxed max-w-xl ${
                isDark ? 'text-white/80' : 'text-[#4A5262]'
              }`}
            >
              {success.message}
            </p>
            <div
              className={`pt-4 border-t flex flex-wrap gap-6 text-sm ${
                isDark ? 'border-white/15 text-white/85' : 'border-[#101C34]/10 text-[#101C34]'
              }`}
            >
              <a
                href={`mailto:${COMPANY_INFO.emailPrimary}?subject=${encodeURIComponent(
                  `Consultation ${success.referenceId} — ${values.service}`
                )}`}
                className="inline-flex items-center gap-2 editorial-link"
              >
                <Mail size={15} aria-hidden="true" />
                <span>{COMPANY_INFO.emailPrimary}</span>
              </a>
              <a
                href={COMPANY_INFO.phoneHref}
                className="inline-flex items-center gap-2 editorial-link"
              >
                <Phone size={15} aria-hidden="true" />
                <span>{COMPANY_INFO.phoneDisplay}</span>
              </a>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setSuccess(null);
                  setValues({
                    fullName: '',
                    email: '',
                    phone: '',
                    nationality: '',
                    service: mappedInitial,
                    currentLocation: '',
                    message: '',
                    consent: false,
                  });
                }}
                className={`text-sm font-medium underline underline-offset-4 cursor-pointer ${
                  isDark ? 'text-white/80 hover:text-white' : 'text-[#101C34]'
                }`}
              >
                Submit another inquiry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      <div aria-hidden="true" className="sr-only">
        <label htmlFor={`${idPrefix}-website`}>Website</label>
        <input
          id={`${idPrefix}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>
      {serverError ? (
        <div
          role="alert"
          className={`p-4 border flex items-start gap-3 text-sm ${
            isDark
              ? 'border-[#FFD166]/40 bg-[#FFD166]/10 text-[#FFD166]'
              : 'border-red-300 bg-red-50 text-red-900'
          }`}
        >
          <AlertCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
        <div>
          <label htmlFor={`${idPrefix}-name`} className={labelClass}>
            Full Name *
          </label>
          <input
            id={`${idPrefix}-name`}
            name="fullName"
            type="text"
            autoComplete="name"
            required
            placeholder="Your full name"
            value={values.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            className={inputBase}
          />
          {errors.fullName ? (
            <p className={errorTextClass}>{errors.fullName}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`${idPrefix}-email`} className={labelClass}>
            Email Address *
          </label>
          <input
            id={`${idPrefix}-email`}
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@domain.com"
            value={values.email}
            onChange={(e) => updateField('email', e.target.value)}
            aria-invalid={Boolean(errors.email)}
            className={inputBase}
          />
          {errors.email ? <p className={errorTextClass}>{errors.email}</p> : null}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
        <div>
          <label htmlFor={`${idPrefix}-phone`} className={labelClass}>
            Phone / WhatsApp
          </label>
          <input
            id={`${idPrefix}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+63 9XX XXX XXXX"
            value={values.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            aria-invalid={Boolean(errors.phone)}
            className={inputBase}
          />
          {errors.phone ? <p className={errorTextClass}>{errors.phone}</p> : null}
        </div>

        <div>
          <label htmlFor={`${idPrefix}-nationality`} className={labelClass}>
            Nationality / Passport Country
          </label>
          <input
            id={`${idPrefix}-nationality`}
            name="nationality"
            type="text"
            placeholder="e.g., United Kingdom, USA, Australia"
            value={values.nationality}
            onChange={(e) => updateField('nationality', e.target.value)}
            className={inputBase}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
        <div>
          <label htmlFor={`${idPrefix}-service`} className={labelClass}>
            Service of Interest *
          </label>
          <select
            id={`${idPrefix}-service`}
            name="service"
            required
            value={values.service}
            onChange={(e) => updateField('service', e.target.value)}
            aria-invalid={Boolean(errors.service)}
            className={selectClass}
          >
            <option value="">Select a visa or immigration service</option>
            {CONSULTATION_SERVICE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.service ? (
            <p className={errorTextClass}>{errors.service}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor={`${idPrefix}-location`} className={labelClass}>
            Current Location
          </label>
          <input
            id={`${idPrefix}-location`}
            name="currentLocation"
            type="text"
            placeholder="Currently in Cebu / Manila / Abroad"
            value={values.currentLocation}
            onChange={(e) => updateField('currentLocation', e.target.value)}
            className={inputBase}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-message`} className={labelClass}>
          How can we assist you? *
        </label>
        <textarea
          id={`${idPrefix}-message`}
          name="message"
          rows={4}
          required
          placeholder="Share your current visa status, planned arrival or departure date, and any questions for our Cebu consultancy team."
          value={values.message}
          onChange={(e) => updateField('message', e.target.value)}
          aria-invalid={Boolean(errors.message)}
          className={`${inputBase} resize-y min-h-[110px]`}
        />
        {errors.message ? (
          <p className={errorTextClass}>{errors.message}</p>
        ) : null}
      </div>

      {visaFinderContext ? (
        <div
          className={`p-5 border rounded-[2px] space-y-3.5 ${
            isDark
              ? 'border-white/15 bg-white/[0.03]'
              : 'border-[#101C34]/15 bg-white'
          }`}
        >
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              id={`${idPrefix}-share-answers`}
              name="shareVisaFinderAnswers"
              type="checkbox"
              checked={shareVisaFinderAnswers}
              onChange={(e) => setShareVisaFinderAnswers(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[#F5C400] cursor-pointer shrink-0"
            />
            <span className="space-y-1">
              <span
                className={`block text-sm font-medium ${
                  isDark ? 'text-white' : 'text-[#101C34]'
                }`}
              >
                Attach my Visa Finder answers to this consultation request
                (optional)
              </span>
              <span
                className={`block text-xs leading-relaxed ${
                  isDark ? 'text-white/65' : 'text-[#4A5262]'
                }`}
              >
                Your questionnaire answers stay private in your browser unless
                you check this box and submit this form.
              </span>
            </span>
          </label>

          {shareVisaFinderAnswers &&
          visaFinderContext.answeredSummary.length > 0 ? (
            <div
              className={`pt-3.5 border-t space-y-2 ${
                isDark ? 'border-white/12' : 'border-[#101C34]/10'
              }`}
            >
              <p
                className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${
                  isDark ? 'text-[#F5C400]' : 'text-[#101C34]'
                }`}
              >
                Responses that will be shared with Expath
              </p>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                {visaFinderContext.answeredSummary.map((item) => (
                  <div key={item.questionId}>
                    <dt
                      className={
                        isDark ? 'text-white/55' : 'text-[#4A5262]'
                      }
                    >
                      {item.questionLabel}
                    </dt>
                    <dd
                      className={`font-medium mt-0.5 ${
                        isDark ? 'text-white/90' : 'text-[#101C34]'
                      }`}
                    >
                      {item.answerLabel}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      ) : null}

      <div>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            id={`${idPrefix}-consent`}
            name="consent"
            type="checkbox"
            checked={values.consent}
            onChange={(e) => updateField('consent', e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#F5C400] cursor-pointer shrink-0"
          />
          <span
            className={`text-sm leading-relaxed ${
              isDark ? 'text-white/75' : 'text-[#4A5262]'
            }`}
          >
            I agree to Expath Philippine Visa Consultancy contacting me regarding
            this inquiry. I understand visa eligibility and approvals are
            determined by the relevant Philippine government agencies.
          </span>
        </label>
        {errors.consent ? (
          <p className={errorTextClass}>{errors.consent}</p>
        ) : null}
      </div>

      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <MagneticButton
          type="submit"
          disabled={submitting}
          variant={isDark ? 'yellow' : 'navy'}
          showArrow={!submitting}
        >
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              <span>Sending Request...</span>
            </span>
          ) : (
            'Request Consultation'
          )}
        </MagneticButton>

        <p
          className={`text-xs ${isDark ? 'text-white/55' : 'text-[#4A5262]'}`}
        >
          Direct desk: {COMPANY_INFO.emailPrimary} · {COMPANY_INFO.phoneDisplay}
        </p>
      </div>
    </form>
  );
}
