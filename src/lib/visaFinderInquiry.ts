export interface VisaFinderInquiryMetadata {
  inquirySource: 'visa_finder';
  sourcePage: string;
  selectedPurpose: string;
  selectedPurposeLabel: string;
  recommendedService: string;
  alternativeServices: string[];
  questionnaireVersion: string;
  answersShared: boolean;
  submittedAnswers: string[];
  assessmentFlags: string[];
  recommendationRationale: string;
  submissionTimestamp: string;
}

function clipText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeStringArray(
  value: unknown,
  maxItems: number,
  maxItemLen: number
): string[] {
  if (!Array.isArray(value)) return [];
  const clean: string[] = [];
  for (const item of value) {
    if (clean.length >= maxItems) break;
    if (typeof item === 'string') {
      const trimmed = item.trim().slice(0, maxItemLen);
      if (trimmed.length > 0) clean.push(trimmed);
    }
  }
  return clean;
}

/**
 * Validates and sanitizes optional Visa Finder consultation metadata on both client and server.
 * Enforces strict data minimization: submittedAnswers is ALWAYS empty unless answersShared === true.
 */
export function sanitizeVisaFinderInquiryMetadata(
  raw: unknown
): VisaFinderInquiryMetadata | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  if (obj.inquirySource !== 'visa_finder') return null;

  const selectedPurpose = clipText(obj.selectedPurpose, 64);
  const selectedPurposeLabel = clipText(obj.selectedPurposeLabel, 120);
  const questionnaireVersion = clipText(obj.questionnaireVersion, 32);
  if (!selectedPurpose || !selectedPurposeLabel || !questionnaireVersion) {
    return null;
  }

  const answersShared = obj.answersShared === true;
  const submittedAnswers = answersShared
    ? sanitizeStringArray(obj.submittedAnswers, 12, 240)
    : [];

  return {
    inquirySource: 'visa_finder',
    sourcePage: clipText(obj.sourcePage, 120) || '/visa-finder',
    selectedPurpose,
    selectedPurposeLabel,
    recommendedService: clipText(obj.recommendedService, 120),
    alternativeServices: sanitizeStringArray(obj.alternativeServices, 4, 120),
    questionnaireVersion,
    answersShared,
    submittedAnswers,
    assessmentFlags: sanitizeStringArray(obj.assessmentFlags, 12, 80),
    recommendationRationale: clipText(obj.recommendationRationale, 600),
    submissionTimestamp:
      clipText(obj.submissionTimestamp, 40) || new Date().toISOString(),
  };
}
