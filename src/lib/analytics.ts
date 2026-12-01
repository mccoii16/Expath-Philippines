/**
 * Lightweight, privacy-safe analytics helper for the Philippine Visa Finder.
 *
 * Strictly emits non-identifying funnel events ONLY to already-configured
 * global analytics integrations (gtag, dataLayer, fbq). Never loads external
 * scripts and never transmits PII, nationality, immigration status, or
 * individual questionnaire answers.
 */

export type VisaFinderAnalyticsEventName =
  | 'visa_finder_open'
  | 'visa_finder_start'
  | 'visa_finder_step_complete'
  | 'visa_finder_complete'
  | 'visa_finder_result_view'
  | 'visa_finder_service_click'
  | 'visa_finder_consultation_click'
  | 'visa_finder_inquiry_submit';

export interface VisaFinderAnalyticsPayload {
  page_path?: string;
  entry_source?: 'direct' | 'homepage_shortcut' | 'navigation' | 'url_param';
  purpose_category?: string;
  step_number?: number;
  service_slug?: string;
  outcome_type?: 'service_recommendation' | 'consultation_recommended';
}

const ALLOWED_KEYS = new Set<keyof VisaFinderAnalyticsPayload>([
  'page_path',
  'entry_source',
  'purpose_category',
  'step_number',
  'service_slug',
  'outcome_type',
]);

declare global {
  interface Window {
    gtag?: (
      command: 'event',
      eventName: string,
      params?: Record<string, string | number>
    ) => void;
    dataLayer?: Array<Record<string, unknown>>;
    fbq?: (
      command: 'trackCustom',
      eventName: string,
      params?: Record<string, string | number>
    ) => void;
  }
}

const submittedConversionRefs = new Set<string>();

/**
 * Strips any unknown or potentially identifying keys so only non-identifying
 * metadata can ever leave the application.
 */
export function sanitizeAnalyticsPayload(
  raw: Record<string, unknown>
): Record<string, string | number> {
  const clean: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!ALLOWED_KEYS.has(key as keyof VisaFinderAnalyticsPayload)) continue;
    if (typeof value === 'string') {
      const trimmed = value.trim().slice(0, 80);
      if (trimmed.length > 0) clean[key] = trimmed;
    } else if (typeof value === 'number' && Number.isFinite(value)) {
      clean[key] = value;
    }
  }
  return clean;
}

export function trackVisaFinderEvent(
  eventName: VisaFinderAnalyticsEventName,
  payload: VisaFinderAnalyticsPayload = {}
): Record<string, string | number> {
  const sanitized = sanitizeAnalyticsPayload(
    payload as Record<string, unknown>
  );

  if (typeof window === 'undefined') {
    return sanitized;
  }

  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, sanitized);
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: eventName,
        ...sanitized,
      });
    }

    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', eventName, sanitized);
    }
  } catch {
    // Analytics must never interrupt user interactions
  }

  return sanitized;
}

/**
 * Fires visa_finder_inquiry_submit strictly once per confirmed consultation referenceId
 * to prevent duplicate conversion reporting.
 */
export function trackVisaFinderInquiryConversion(
  referenceId: string,
  payload: VisaFinderAnalyticsPayload = {}
): boolean {
  const key = referenceId.trim();
  if (!key || submittedConversionRefs.has(key)) {
    return false;
  }
  submittedConversionRefs.add(key);
  trackVisaFinderEvent('visa_finder_inquiry_submit', {
    page_path: '/visa-finder',
    ...payload,
  });
  return true;
}

/** Exposed solely for unit tests to reset deduplication state between assertions. */
export function _resetAnalyticsConversionCache(): void {
  submittedConversionRefs.clear();
}
