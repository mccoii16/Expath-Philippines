export interface ConsultationPayload {
  fullName: string;
  email: string;
  phone: string;
  nationality: string;
  service: string;
  currentLocation: string;
  message: string;
  consent: boolean;
}

export type ConsultationFieldErrors = Partial<
  Record<keyof ConsultationPayload, string>
>;

export interface ValidationResult {
  valid: boolean;
  errors: ConsultationFieldErrors;
  sanitized: ConsultationPayload;
}

export const CONSULTATION_SERVICE_OPTIONS = [
  'SRRV Retirement Visa',
  '13A Marriage Visa',
  '9G Working Visa',
  '9A Tourist Visa Extension',
  'Motion for Reconsideration',
  'Visa Downgrade',
  'ECC Exit Clearance',
  'Annual Report / Other BI Assistance',
  'Not Sure Yet — General Assessment',
] as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[+\d\s().-]{7,25}$/;

export function mapSlugToServiceOption(slugOrLabel?: string | null): string {
  if (!slugOrLabel) return '';
  const normalized = slugOrLabel.trim().toLowerCase();

  const exactMatch = CONSULTATION_SERVICE_OPTIONS.find(
    (opt) => opt.toLowerCase() === normalized
  );
  if (exactMatch) return exactMatch;

  if (normalized.includes('srrv') || normalized.includes('retire')) {
    return 'SRRV Retirement Visa';
  }
  if (normalized.includes('13a') || normalized.includes('marriage')) {
    return '13A Marriage Visa';
  }
  if (normalized.includes('9g') || normalized.includes('working')) {
    return '9G Working Visa';
  }
  if (normalized.includes('9a') || normalized.includes('tourist')) {
    return '9A Tourist Visa Extension';
  }
  if (normalized.includes('reconsideration') || normalized === 'mr') {
    return 'Motion for Reconsideration';
  }
  if (normalized.includes('downgrade')) {
    return 'Visa Downgrade';
  }
  if (normalized.includes('ecc') || normalized.includes('clearance')) {
    return 'ECC Exit Clearance';
  }
  return '';
}

export function validateConsultationInput(
  input: Partial<ConsultationPayload>
): ValidationResult {
  const sanitized: ConsultationPayload = {
    fullName: (input.fullName ?? '').trim(),
    email: (input.email ?? '').trim(),
    phone: (input.phone ?? '').trim(),
    nationality: (input.nationality ?? '').trim(),
    service: (input.service ?? '').trim(),
    currentLocation: (input.currentLocation ?? '').trim(),
    message: (input.message ?? '').trim(),
    consent: Boolean(input.consent),
  };

  const errors: ConsultationFieldErrors = {};

  if (sanitized.fullName.length < 2) {
    errors.fullName = 'Please enter your full name.';
  } else if (sanitized.fullName.length > 120) {
    errors.fullName = 'Full name must be under 120 characters.';
  }

  if (!sanitized.email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(sanitized.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (sanitized.phone && !PHONE_PATTERN.test(sanitized.phone)) {
    errors.phone = 'Please enter a valid phone or WhatsApp number.';
  }

  if (!sanitized.service) {
    errors.service = 'Please select the visa or immigration service you need.';
  }

  if (sanitized.message.length < 10) {
    errors.message =
      'Please share a brief overview of your situation or timeline (at least 10 characters).';
  } else if (sanitized.message.length > 3000) {
    errors.message = 'Message must be under 3,000 characters.';
  }

  if (!sanitized.consent) {
    errors.consent =
      'Please confirm that Expath Philippines may contact you regarding this inquiry.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}
