import type { ServiceSlug } from '../data/serviceImages';

export const VISA_FINDER_VERSION = '1.0.0';

export type VisaFinderPurposeId =
  | 'retirement'
  | 'marriage'
  | 'employment'
  | 'tourist-extension'
  | 'immigration-concern'
  | 'departure'
  | 'not-sure';

export type VisaFinderIconKey =
  | 'compass'
  | 'heart'
  | 'briefcase'
  | 'calendar'
  | 'shield-alert'
  | 'plane-takeoff'
  | 'help-circle';

export interface VisaFinderPurposeOption {
  id: VisaFinderPurposeId;
  label: string;
  shortLabel: string;
  description: string;
  icon: VisaFinderIconKey;
  featuredOnHomepage: boolean;
}

export type VisaFinderAnswers = Partial<{
  purpose: VisaFinderPurposeId;
  // Retirement pathway
  ret_location: 'inside' | 'outside';
  ret_age_range: 'under_40' | '40_to_49' | '50_plus' | 'prefer_not_to_say';
  ret_background: 'foreign_national' | 'former_filipino' | 'special_retired_officer' | 'unsure';
  ret_pension: 'yes' | 'no' | 'unsure';
  ret_dependents: 'solo' | 'with_dependents' | 'unsure';
  ret_stay_horizon: 'long_term' | 'seasonal_or_exploring' | 'unsure';
  // Marriage pathway
  mar_legal_status: 'married_ph' | 'married_abroad' | 'planning_marriage' | 'not_married';
  mar_location: 'inside' | 'outside';
  mar_citizenship_reciprocity: 'standard_foreign' | 'reciprocity_unsure' | 'former_or_dual_filipino';
  mar_current_status: 'valid_tourist' | 'probationary_13a' | 'other_visa' | 'expired_or_unsure';
  mar_goal: 'initial_application' | 'probationary_to_permanent' | 'status_issue_or_change' | 'unsure';
  // Employment pathway
  emp_sponsor: 'confirmed_employer' | 'in_discussions' | 'self_employed_or_remote' | 'no_employer';
  emp_scenario: 'new_application' | 'renewal' | 'changing_employers' | 'employment_ending';
  emp_location_status: 'outside_ph' | 'tourist_entry' | 'active_9g' | 'other_visa' | 'expired_or_unsure';
  emp_aep: 'have_aep' | 'in_progress' | 'not_yet' | 'unsure';
  // Tourist extension pathway
  tour_location: 'inside' | 'outside';
  tour_entry_type: 'visa_free' | 'embassy_9a' | 'other_status' | 'unsure';
  tour_validity: 'valid' | 'expiring_soon' | 'expired' | 'unsure';
  tour_previous_extensions: 'none' | 'one_or_more' | 'extended_long_term' | 'unsure';
  tour_planned_duration: 'short_extension' | 'several_months' | 'long_term_stay' | 'unsure';
  // Immigration assistance pathway
  imm_concern:
    | 'expired_stay'
    | 'adverse_decision'
    | 'employment_ended'
    | 'sponsorship_changed'
    | 'status_change'
    | 'unsure_status'
    | 'other';
  imm_urgency: 'imminent_deadline' | 'received_notice' | 'no_immediate_deadline' | 'unsure';
  imm_current_visa: 'tourist_9a' | 'employment_9g' | 'marriage_13a' | 'other_visa' | 'unsure';
  imm_next_plan: 'remain_legally' | 'transition_new_visa' | 'depart_philippines' | 'unsure';
  // Departure pathway
  dep_location: 'inside' | 'outside';
  dep_status: 'tourist_9a' | 'resident_or_work_visa' | 'srrv_holder' | 'downgraded_or_cancelled' | 'expired_or_unsure';
  dep_length: 'under_6_months' | '6_months_or_more' | 'unsure';
  dep_type: 'temporary' | 'permanent' | 'unsure';
  dep_timing: 'within_2_weeks' | '2_to_6_weeks' | 'over_6_weeks' | 'flexible';
  // General guidance pathway
  gen_intent:
    | 'long_term_living'
    | 'family_connection'
    | 'work_or_business'
    | 'extended_visit'
    | 'resolve_or_depart'
    | 'still_exploring';
  gen_location: 'inside' | 'outside';
  gen_current_status: 'valid_temporary' | 'existing_long_term' | 'expired_or_uncertain';
  gen_horizon: 'short_term' | 'medium_term' | 'long_term' | 'unsure';
}>;

export type VisaFinderQuestionId = Exclude<keyof VisaFinderAnswers, 'purpose'>;

export interface VisaFinderAnswerOptionConfig {
  value: string;
  label: string;
  description?: string;
  relevantServices?: ServiceSlug[];
  flags?: string[];
}

export interface VisaFinderQuestionConfig {
  id: VisaFinderQuestionId;
  pathway: VisaFinderPurposeId;
  prompt: string;
  summaryLabel: string;
  helperText?: string;
  required: boolean;
  options: VisaFinderAnswerOptionConfig[];
  visibleWhen?: (answers: VisaFinderAnswers) => boolean;
}

export const VISA_FINDER_PURPOSE_OPTIONS: VisaFinderPurposeOption[] = [
  {
    id: 'retirement',
    label: 'Retire in the Philippines',
    shortLabel: 'Retire in the Philippines',
    description: 'Explore retirement and long-term residency options.',
    icon: 'compass',
    featuredOnHomepage: true,
  },
  {
    id: 'marriage',
    label: 'Live with my Filipino spouse',
    shortLabel: 'Live with my Filipino spouse',
    description: 'Explore marriage-based residency.',
    icon: 'heart',
    featuredOnHomepage: true,
  },
  {
    id: 'employment',
    label: 'Work in the Philippines',
    shortLabel: 'Work in the Philippines',
    description: 'Explore employment-related immigration requirements.',
    icon: 'briefcase',
    featuredOnHomepage: true,
  },
  {
    id: 'tourist-extension',
    label: 'Extend my visit',
    shortLabel: 'Extend my stay',
    description: 'Explore tourist visa extension options.',
    icon: 'calendar',
    featuredOnHomepage: true,
  },
  {
    id: 'immigration-concern',
    label: 'Resolve an immigration concern',
    shortLabel: 'Resolve an immigration concern',
    description: 'Get guidance on existing immigration or visa status concerns.',
    icon: 'shield-alert',
    featuredOnHomepage: true,
  },
  {
    id: 'departure',
    label: 'Prepare to leave the Philippines',
    shortLabel: 'Prepare to leave the Philippines',
    description: 'Explore applicable departure clearance requirements.',
    icon: 'plane-takeoff',
    featuredOnHomepage: true,
  },
  {
    id: 'not-sure',
    label: "I'm not sure",
    shortLabel: 'Explore general guidance',
    description: 'Receive general guidance based on additional questions.',
    icon: 'help-circle',
    featuredOnHomepage: false,
  },
];

const VALID_PURPOSES = new Set<string>(VISA_FINDER_PURPOSE_OPTIONS.map((o) => o.id));

/**
 * Strictly validates the ?purpose= URL query parameter against the allowlisted pathways.
 */
export function parseVisaFinderPurposeParam(
  raw: string | null | undefined
): VisaFinderPurposeId | null {
  if (!raw || typeof raw !== 'string') return null;
  const normalized = raw.trim().toLowerCase();
  if (VALID_PURPOSES.has(normalized)) {
    return normalized as VisaFinderPurposeId;
  }
  return null;
}

export function getPurposeOption(
  id: VisaFinderPurposeId | undefined
): VisaFinderPurposeOption | undefined {
  if (!id) return undefined;
  return VISA_FINDER_PURPOSE_OPTIONS.find((opt) => opt.id === id);
}

export const VISA_FINDER_QUESTIONS: Record<
  VisaFinderPurposeId,
  VisaFinderQuestionConfig[]
> = {
  retirement: [
    {
      id: 'ret_location',
      pathway: 'retirement',
      prompt: 'Are you currently inside or outside the Philippines?',
      summaryLabel: 'Current location',
      helperText:
        'This helps us understand whether entry planning or in-country coordination may be relevant.',
      required: true,
      options: [
        {
          value: 'inside',
          label: 'Currently inside the Philippines',
          description: 'Already in the country on a visitor or existing visa.',
        },
        {
          value: 'outside',
          label: 'Currently outside the Philippines',
          description: 'Planning relocation or preparing documents from abroad.',
        },
      ],
    },
    {
      id: 'ret_age_range',
      pathway: 'retirement',
      prompt: 'What is your age range?',
      summaryLabel: 'Age range',
      helperText:
        'We only ask for a general age bracket. Official PRA age criteria are verified individually.',
      required: true,
      options: [
        {
          value: '50_plus',
          label: '50 years old or above',
          relevantServices: ['srrv-retirement-visa'],
        },
        {
          value: '40_to_49',
          label: '40 to 49 years old',
          relevantServices: ['srrv-retirement-visa'],
          flags: ['expanded_age_bracket_review'],
        },
        {
          value: 'under_40',
          label: 'Under 40 years old',
          flags: ['age_verification_needed'],
        },
        {
          value: 'prefer_not_to_say',
          label: 'Prefer not to specify',
          flags: ['age_verification_needed'],
        },
      ],
    },
    {
      id: 'ret_background',
      pathway: 'retirement',
      prompt: 'Which best describes your background?',
      summaryLabel: 'Applicant background',
      helperText:
        'The Philippine Retirement Authority maintains distinct tracks for foreign nationals, former Filipinos, and certain retired officials.',
      required: true,
      options: [
        {
          value: 'foreign_national',
          label: 'Foreign national',
          description: 'Non-Filipino citizen planning retirement in the Philippines.',
          relevantServices: ['srrv-retirement-visa'],
        },
        {
          value: 'former_filipino',
          label: 'Former Filipino citizen',
          description: 'Previously held Philippine citizenship and now hold a foreign passport.',
          relevantServices: ['srrv-retirement-visa'],
          flags: ['former_filipino_courtesy_review'],
        },
        {
          value: 'special_retired_officer',
          label: 'Retired diplomat, international organization, or military officer',
          description: 'Eligible service backgrounds may be assessed for Courtesy categories.',
          relevantServices: ['srrv-retirement-visa'],
          flags: ['courtesy_track_review'],
        },
        {
          value: 'unsure',
          label: 'Not sure / other background',
          flags: ['background_verification_needed'],
        },
      ],
    },
    {
      id: 'ret_pension',
      pathway: 'retirement',
      prompt: 'Do you currently receive a regular retirement pension?',
      summaryLabel: 'Pension status',
      helperText:
        'Pension status can influence which SRRV category may apply, subject to current PRA rules.',
      required: true,
      options: [
        {
          value: 'yes',
          label: 'Yes, I receive a regular pension',
        },
        {
          value: 'no',
          label: 'No, I do not receive a pension',
        },
        {
          value: 'unsure',
          label: 'Not sure / pension starts later',
        },
      ],
    },
    {
      id: 'ret_dependents',
      pathway: 'retirement',
      prompt: 'Are you planning to include a spouse or eligible dependents?',
      summaryLabel: 'Spouse or dependents',
      required: true,
      options: [
        {
          value: 'solo',
          label: 'Applying individually',
        },
        {
          value: 'with_dependents',
          label: 'Including a spouse and/or eligible dependents',
          flags: ['dependents_included'],
        },
        {
          value: 'unsure',
          label: 'Still deciding',
        },
      ],
    },
    {
      id: 'ret_stay_horizon',
      pathway: 'retirement',
      prompt: 'Are you planning long-term retirement residency in the Philippines?',
      summaryLabel: 'Stay horizon',
      required: true,
      options: [
        {
          value: 'long_term',
          label: 'Yes, long-term or indefinite residency',
          relevantServices: ['srrv-retirement-visa'],
        },
        {
          value: 'seasonal_or_exploring',
          label: 'Short-term visits first while exploring',
          description: 'Spending a few months before committing to permanent residency.',
          relevantServices: ['9a-tourist-visa-extension', 'srrv-retirement-visa'],
          flags: ['exploratory_retirement_stay'],
        },
        {
          value: 'unsure',
          label: 'Not sure yet',
          flags: ['timeline_uncertain'],
        },
      ],
    },
  ],

  marriage: [
    {
      id: 'mar_legal_status',
      pathway: 'marriage',
      prompt: 'Are you legally married to a Filipino citizen?',
      summaryLabel: 'Marital status',
      helperText:
        'The 13(a) Non-Quota Immigrant Visa requires a legally valid marriage recognized under Philippine law.',
      required: true,
      options: [
        {
          value: 'married_ph',
          label: 'Yes — married in the Philippines',
          description: 'Marriage registered or being registered with the PSA.',
          relevantServices: ['13a-marriage-visa'],
        },
        {
          value: 'married_abroad',
          label: 'Yes — married outside the Philippines',
          description: 'Foreign marriages require a registered Report of Marriage with Philippine authorities.',
          relevantServices: ['13a-marriage-visa'],
          flags: ['foreign_marriage_registration_check'],
        },
        {
          value: 'planning_marriage',
          label: 'Not yet — planning to marry soon',
          flags: ['marriage_not_yet_solemnized'],
        },
        {
          value: 'not_married',
          label: 'No / unmarried partner',
          flags: ['no_legal_marriage_basis'],
        },
      ],
    },
    {
      id: 'mar_location',
      pathway: 'marriage',
      prompt: 'Are you currently in the Philippines?',
      summaryLabel: 'Current location',
      required: true,
      options: [
        {
          value: 'inside',
          label: 'Yes, currently in the Philippines',
        },
        {
          value: 'outside',
          label: 'No, currently outside the Philippines',
          flags: ['applicant_outside_philippines'],
        },
      ],
    },
    {
      id: 'mar_citizenship_reciprocity',
      pathway: 'marriage',
      prompt: 'Which best describes your citizenship standing?',
      summaryLabel: 'Citizenship context',
      helperText:
        '13(a) eligibility depends on whether your country of citizenship grants reciprocal residency privileges to Filipino citizens.',
      required: true,
      options: [
        {
          value: 'standard_foreign',
          label: 'Foreign national — please check reciprocity during consultation',
          flags: ['reciprocity_verification_needed'],
        },
        {
          value: 'reciprocity_unsure',
          label: 'My nationality may have special restrictions or I am unsure',
          flags: ['reciprocity_verification_needed', 'potential_alternative_spousal_pathway'],
        },
        {
          value: 'former_or_dual_filipino',
          label: 'Former Filipino citizen or dual citizenship inquiry',
          flags: ['former_filipino_status_check'],
        },
      ],
    },
    {
      id: 'mar_current_status',
      pathway: 'marriage',
      prompt: 'What is your current Philippine immigration status?',
      summaryLabel: 'Current immigration status',
      required: true,
      visibleWhen: (a) => a.mar_location === 'inside',
      options: [
        {
          value: 'valid_tourist',
          label: 'Valid temporary visitor / 9(a) tourist stay',
        },
        {
          value: 'probationary_13a',
          label: 'Existing 1-year Probationary 13(a) visa',
          relevantServices: ['13a-marriage-visa'],
        },
        {
          value: 'other_visa',
          label: 'Another long-term or employment visa (e.g., 9G)',
          flags: ['status_transition_review'],
        },
        {
          value: 'expired_or_unsure',
          label: 'My authorized stay may have expired or I am unsure',
          flags: ['expired_authorized_stay'],
        },
      ],
    },
    {
      id: 'mar_goal',
      pathway: 'marriage',
      prompt: 'Are you applying for initial marriage-based residency or seeking assistance with an existing visa?',
      summaryLabel: 'Application stage',
      required: true,
      visibleWhen: (a) =>
        a.mar_legal_status === 'married_ph' || a.mar_legal_status === 'married_abroad',
      options: [
        {
          value: 'initial_application',
          label: 'Applying for initial 13(a) residency',
          relevantServices: ['13a-marriage-visa'],
        },
        {
          value: 'probationary_to_permanent',
          label: 'Converting Probationary 13(a) to Permanent status',
          relevantServices: ['13a-marriage-visa'],
        },
        {
          value: 'status_issue_or_change',
          label: 'Resolving a status change, renewal, or compliance question',
          flags: ['case_specific_bi_review'],
        },
        {
          value: 'unsure',
          label: 'Not sure which step comes first',
        },
      ],
    },
  ],

  employment: [
    {
      id: 'emp_sponsor',
      pathway: 'employment',
      prompt: 'Do you have a Philippine-registered employer or prospective employer?',
      summaryLabel: 'Employer sponsorship',
      helperText:
        'A Philippine (9G) commercial work visa requires sponsorship from a registered Philippine company.',
      required: true,
      options: [
        {
          value: 'confirmed_employer',
          label: 'Yes, I have a Philippine employer sponsoring me',
          relevantServices: ['9g-working-visa'],
        },
        {
          value: 'in_discussions',
          label: 'I am in discussions with a Philippine employer',
          flags: ['employer_confirmation_pending'],
        },
        {
          value: 'self_employed_or_remote',
          label: 'I work remotely for an overseas company or am self-employed',
          flags: ['no_philippine_employer'],
        },
        {
          value: 'no_employer',
          label: 'No, I do not currently have a Philippine employer',
          flags: ['no_philippine_employer'],
        },
      ],
    },
    {
      id: 'emp_scenario',
      pathway: 'employment',
      prompt: 'Which best describes your current employment visa situation?',
      summaryLabel: 'Employment situation',
      required: true,
      visibleWhen: (a) =>
        a.emp_sponsor === 'confirmed_employer' || a.emp_sponsor === 'in_discussions',
      options: [
        {
          value: 'new_application',
          label: 'Applying for a new employment visa',
          relevantServices: ['9g-working-visa'],
        },
        {
          value: 'renewal',
          label: 'Renewing an existing employment visa with the same employer',
          relevantServices: ['9g-working-visa'],
        },
        {
          value: 'changing_employers',
          label: 'Changing from one Philippine employer to another',
          relevantServices: ['visa-downgrade', '9g-working-visa'],
          flags: ['employer_change_review'],
        },
        {
          value: 'employment_ending',
          label: 'My Philippine employment is ending or has ended',
          relevantServices: ['visa-downgrade'],
          flags: ['employment_termination_review'],
        },
      ],
    },
    {
      id: 'emp_location_status',
      pathway: 'employment',
      prompt: 'What is your current immigration status?',
      summaryLabel: 'Current immigration status',
      required: true,
      options: [
        {
          value: 'outside_ph',
          label: 'Currently outside the Philippines',
        },
        {
          value: 'tourist_entry',
          label: 'Inside the Philippines on a temporary visitor / 9(a) stay',
        },
        {
          value: 'active_9g',
          label: 'Currently hold an active (9G) employment visa',
        },
        {
          value: 'other_visa',
          label: 'Hold another Philippine visa (e.g., 13A, SRRV, or other)',
          flags: ['existing_visa_work_rules_check'],
        },
        {
          value: 'expired_or_unsure',
          label: 'My authorized stay may have expired or I am unsure',
          flags: ['expired_authorized_stay'],
        },
      ],
    },
    {
      id: 'emp_aep',
      pathway: 'employment',
      prompt: 'Have you already obtained applicable employment authorization (such as a DOLE AEP), if known?',
      summaryLabel: 'DOLE AEP status',
      helperText:
        'Most commercial (9G) filings require a Department of Labor and Employment (DOLE) Alien Employment Permit.',
      required: true,
      visibleWhen: (a) =>
        a.emp_sponsor === 'confirmed_employer' &&
        (a.emp_scenario === 'new_application' ||
          a.emp_scenario === 'renewal' ||
          a.emp_scenario === 'changing_employers'),
      options: [
        {
          value: 'have_aep',
          label: 'Yes, an AEP has already been issued',
        },
        {
          value: 'in_progress',
          label: 'An AEP application is currently in progress',
        },
        {
          value: 'not_yet',
          label: 'Not yet — we need guidance on AEP and 9G together',
        },
        {
          value: 'unsure',
          label: 'Not sure',
        },
      ],
    },
  ],

  'tourist-extension': [
    {
      id: 'tour_location',
      pathway: 'tourist-extension',
      prompt: 'Are you currently in the Philippines?',
      summaryLabel: 'Current location',
      helperText:
        'Bureau of Immigration tourist extensions are processed inside the Philippines after arrival.',
      required: true,
      options: [
        {
          value: 'inside',
          label: 'Yes, I am currently in the Philippines',
          relevantServices: ['9a-tourist-visa-extension'],
        },
        {
          value: 'outside',
          label: 'No, I am planning an upcoming visit from abroad',
          flags: ['pre_arrival_tourist_planning'],
        },
      ],
    },
    {
      id: 'tour_entry_type',
      pathway: 'tourist-extension',
      prompt: 'What is your current (or expected) visitor entry status?',
      summaryLabel: 'Visitor entry type',
      helperText:
        'Extension rules and stay limits depend on nationality and whether you entered visa-free or with a Philippine Embassy 9(a) visa.',
      required: true,
      options: [
        {
          value: 'visa_free',
          label: 'Visa-free temporary visitor entry',
          relevantServices: ['9a-tourist-visa-extension'],
        },
        {
          value: 'embassy_9a',
          label: '9(a) Tourist Visa issued by a Philippine Embassy or Consulate',
          relevantServices: ['9a-tourist-visa-extension'],
        },
        {
          value: 'other_status',
          label: 'Another visa category or Balikbayan privilege',
          flags: ['non_standard_visitor_entry_check'],
        },
        {
          value: 'unsure',
          label: 'Not sure',
          flags: ['entry_classification_check'],
        },
      ],
    },
    {
      id: 'tour_validity',
      pathway: 'tourist-extension',
      prompt: 'Is your current authorized stay still valid?',
      summaryLabel: 'Authorized stay validity',
      required: true,
      visibleWhen: (a) => a.tour_location === 'inside',
      options: [
        {
          value: 'valid',
          label: 'Yes, my authorized stay is valid',
          relevantServices: ['9a-tourist-visa-extension'],
        },
        {
          value: 'expiring_soon',
          label: 'Yes, but it expires within the next 7–14 days',
          relevantServices: ['9a-tourist-visa-extension'],
          flags: ['approaching_extension_deadline'],
        },
        {
          value: 'expired',
          label: 'No, my authorized stay has already expired',
          flags: ['expired_authorized_stay'],
        },
        {
          value: 'unsure',
          label: 'I am unsure whether my stay is still valid',
          flags: ['expired_authorized_stay', 'status_verification_needed'],
        },
      ],
    },
    {
      id: 'tour_previous_extensions',
      pathway: 'tourist-extension',
      prompt: 'Have you previously extended your stay during this visit?',
      summaryLabel: 'Prior extensions',
      required: true,
      visibleWhen: (a) => a.tour_location === 'inside',
      options: [
        {
          value: 'none',
          label: 'No, this would be my first extension',
        },
        {
          value: 'one_or_more',
          label: 'Yes, I have extended once or a few times',
        },
        {
          value: 'extended_long_term',
          label: 'Yes, I have been in the Philippines for a prolonged period',
          flags: ['long_cumulative_stay_review'],
        },
        {
          value: 'unsure',
          label: 'Not sure',
        },
      ],
    },
    {
      id: 'tour_planned_duration',
      pathway: 'tourist-extension',
      prompt: 'How long are you planning to remain in the Philippines?',
      summaryLabel: 'Intended stay duration',
      required: true,
      options: [
        {
          value: 'short_extension',
          label: '1 to 2 additional months',
          relevantServices: ['9a-tourist-visa-extension'],
        },
        {
          value: 'several_months',
          label: 'Several months (3 to 6 months or more)',
          relevantServices: ['9a-tourist-visa-extension'],
          flags: ['acr_and_ecc_awareness'],
        },
        {
          value: 'long_term_stay',
          label: 'Long-term living (1 year or longer)',
          flags: ['long_term_pathway_worth_discussing'],
        },
        {
          value: 'unsure',
          label: 'Still deciding',
        },
      ],
    },
  ],

  'immigration-concern': [
    {
      id: 'imm_concern',
      pathway: 'immigration-concern',
      prompt: 'Which best describes your primary immigration concern?',
      summaryLabel: 'Primary concern',
      helperText:
        'Select the option closest to your situation. Complex immigration matters always require case-specific verification.',
      required: true,
      options: [
        {
          value: 'expired_stay',
          label: 'My authorized stay has expired',
          flags: ['expired_authorized_stay', 'case_specific_bi_review'],
        },
        {
          value: 'adverse_decision',
          label: 'My visa application received an adverse decision',
          relevantServices: ['motion-for-reconsideration'],
          flags: ['adverse_immigration_action', 'case_specific_bi_review'],
        },
        {
          value: 'employment_ended',
          label: 'My employment has ended',
          relevantServices: ['visa-downgrade'],
          flags: ['employment_termination_review'],
        },
        {
          value: 'sponsorship_changed',
          label: 'My visa sponsorship has changed',
          relevantServices: ['visa-downgrade'],
          flags: ['sponsorship_change_review'],
        },
        {
          value: 'status_change',
          label: 'I need to change my current immigration status',
          flags: ['status_transition_review'],
        },
        {
          value: 'unsure_status',
          label: 'I am unsure about my current immigration status',
          flags: ['status_verification_needed'],
        },
        {
          value: 'other',
          label: 'Other immigration concern',
          flags: ['case_specific_bi_review'],
        },
      ],
    },
    {
      id: 'imm_urgency',
      pathway: 'immigration-concern',
      prompt: 'Are you facing an imminent deadline, flight date, or official Bureau of Immigration notice?',
      summaryLabel: 'Urgency / deadlines',
      required: true,
      options: [
        {
          value: 'imminent_deadline',
          label: 'Yes — an urgent deadline or upcoming flight is approaching',
          flags: ['imminent_deadline'],
        },
        {
          value: 'received_notice',
          label: 'Yes — I have received a written BI notice or order',
          flags: ['adverse_immigration_action', 'imminent_deadline'],
        },
        {
          value: 'no_immediate_deadline',
          label: 'No immediate deadline, but I want to address this properly',
        },
        {
          value: 'unsure',
          label: 'I am not sure whether a deadline applies',
          flags: ['status_verification_needed'],
        },
      ],
    },
    {
      id: 'imm_current_visa',
      pathway: 'immigration-concern',
      prompt: 'What is (or was) your most recent Philippine visa or entry status?',
      summaryLabel: 'Most recent visa status',
      required: true,
      options: [
        {
          value: 'tourist_9a',
          label: 'Temporary visitor / 9(a) tourist stay',
        },
        {
          value: 'employment_9g',
          label: '(9G) Pre-Arranged Employment Visa',
        },
        {
          value: 'marriage_13a',
          label: '13(a) Marriage Visa',
        },
        {
          value: 'other_visa',
          label: 'Another Philippine visa category',
        },
        {
          value: 'unsure',
          label: 'Not sure / need record verification',
          flags: ['status_verification_needed'],
        },
      ],
    },
    {
      id: 'imm_next_plan',
      pathway: 'immigration-concern',
      prompt: 'What is your goal once this issue is reviewed?',
      summaryLabel: 'Desired next step',
      required: true,
      visibleWhen: (a) =>
        a.imm_concern === 'expired_stay' ||
        a.imm_concern === 'employment_ended' ||
        a.imm_concern === 'sponsorship_changed' ||
        a.imm_concern === 'status_change',
      options: [
        {
          value: 'remain_legally',
          label: 'Remain lawfully in the Philippines on a temporary stay',
        },
        {
          value: 'transition_new_visa',
          label: 'Transition to a new visa or new sponsoring employer',
        },
        {
          value: 'depart_philippines',
          label: 'Regularize my record and depart the Philippines',
          relevantServices: ['ecc'],
        },
        {
          value: 'unsure',
          label: 'I need guidance on my lawful options first',
        },
      ],
    },
  ],

  departure: [
    {
      id: 'dep_location',
      pathway: 'departure',
      prompt: 'Are you currently in the Philippines?',
      summaryLabel: 'Current location',
      required: true,
      options: [
        {
          value: 'inside',
          label: 'Yes, currently inside the Philippines',
        },
        {
          value: 'outside',
          label: 'No, currently outside the Philippines',
          flags: ['outside_philippines_departure_inquiry'],
        },
      ],
    },
    {
      id: 'dep_status',
      pathway: 'departure',
      prompt: 'What is your current visa or immigration status?',
      summaryLabel: 'Current visa status',
      helperText:
        'Whether an Emigration Clearance Certificate (ECC-A or ECC-B) applies depends directly on your visa classification.',
      required: true,
      options: [
        {
          value: 'tourist_9a',
          label: 'Temporary visitor / 9(a) tourist stay',
          relevantServices: ['ecc'],
        },
        {
          value: 'resident_or_work_visa',
          label: 'Active resident or employment visa (e.g., 13A or 9G with ACR I-Card)',
          relevantServices: ['ecc'],
          flags: ['ecc_b_consideration'],
        },
        {
          value: 'srrv_holder',
          label: "Active Special Resident Retiree's Visa (SRRV)",
          flags: ['srrv_departure_rules_check'],
        },
        {
          value: 'downgraded_or_cancelled',
          label: 'Recently downgraded or cancelled visa',
          relevantServices: ['ecc'],
          flags: ['ecc_a_consideration'],
        },
        {
          value: 'expired_or_unsure',
          label: 'My stay may have expired or I am unsure of my status',
          flags: ['expired_authorized_stay', 'status_verification_needed'],
        },
      ],
    },
    {
      id: 'dep_length',
      pathway: 'departure',
      prompt: 'Approximately how long have you stayed in the Philippines on this visit?',
      summaryLabel: 'Length of stay',
      required: true,
      visibleWhen: (a) => a.dep_location === 'inside',
      options: [
        {
          value: 'under_6_months',
          label: 'Less than 6 months',
        },
        {
          value: '6_months_or_more',
          label: '6 months or longer',
          relevantServices: ['ecc'],
          flags: ['ecc_a_consideration'],
        },
        {
          value: 'unsure',
          label: 'Not sure of exact cumulative stay',
          flags: ['stay_duration_verification_needed'],
        },
      ],
    },
    {
      id: 'dep_type',
      pathway: 'departure',
      prompt: 'Are you leaving temporarily or permanently?',
      summaryLabel: 'Departure type',
      required: true,
      options: [
        {
          value: 'temporary',
          label: 'Leaving temporarily and planning to return',
        },
        {
          value: 'permanent',
          label: 'Leaving permanently or not planning to return soon',
          flags: ['permanent_departure_review'],
        },
        {
          value: 'unsure',
          label: 'Not sure yet',
        },
      ],
    },
    {
      id: 'dep_timing',
      pathway: 'departure',
      prompt: 'When are you planning to depart?',
      summaryLabel: 'Planned departure',
      required: true,
      options: [
        {
          value: 'within_2_weeks',
          label: 'Within the next 2 weeks',
          flags: ['approaching_departure'],
        },
        {
          value: '2_to_6_weeks',
          label: 'In 2 to 6 weeks',
        },
        {
          value: 'over_6_weeks',
          label: 'More than 6 weeks from now',
        },
        {
          value: 'flexible',
          label: 'Flexible / no flight booked yet',
        },
      ],
    },
  ],

  'not-sure': [
    {
      id: 'gen_intent',
      pathway: 'not-sure',
      prompt: 'Which of the following is closest to what you are considering in the Philippines?',
      summaryLabel: 'Intended activity',
      helperText:
        'A broad indication helps us narrow down whether any specific service guide may be relevant.',
      required: true,
      options: [
        {
          value: 'long_term_living',
          label: 'Living or retiring in the Philippines long-term',
          relevantServices: ['srrv-retirement-visa'],
        },
        {
          value: 'family_connection',
          label: 'Living with a Filipino spouse or family member',
          relevantServices: ['13a-marriage-visa'],
        },
        {
          value: 'work_or_business',
          label: 'Working for a company or exploring business activities',
          relevantServices: ['9g-working-visa'],
        },
        {
          value: 'extended_visit',
          label: 'Visiting or staying longer temporarily',
          relevantServices: ['9a-tourist-visa-extension'],
        },
        {
          value: 'resolve_or_depart',
          label: 'Checking visa compliance or preparing to leave',
          relevantServices: ['ecc'],
        },
        {
          value: 'still_exploring',
          label: 'I am still exploring all possibilities',
          flags: ['insufficient_information'],
        },
      ],
    },
    {
      id: 'gen_location',
      pathway: 'not-sure',
      prompt: 'Are you currently inside or outside the Philippines?',
      summaryLabel: 'Current location',
      required: true,
      options: [
        {
          value: 'inside',
          label: 'Currently inside the Philippines',
        },
        {
          value: 'outside',
          label: 'Currently outside the Philippines',
        },
      ],
    },
    {
      id: 'gen_current_status',
      pathway: 'not-sure',
      prompt: 'How would you describe your current stay in the Philippines?',
      summaryLabel: 'Current stay standing',
      required: true,
      visibleWhen: (a) => a.gen_location === 'inside',
      options: [
        {
          value: 'valid_temporary',
          label: 'Valid temporary visitor / tourist stay',
        },
        {
          value: 'existing_long_term',
          label: 'Existing long-term, marriage, retirement, or employment visa',
        },
        {
          value: 'expired_or_uncertain',
          label: 'My stay may have expired or I am unsure of my status',
          flags: ['expired_authorized_stay', 'status_verification_needed'],
        },
      ],
    },
    {
      id: 'gen_horizon',
      pathway: 'not-sure',
      prompt: 'What timeframe are you planning for?',
      summaryLabel: 'Planned timeframe',
      required: true,
      options: [
        {
          value: 'short_term',
          label: 'A few weeks to a few months',
        },
        {
          value: 'medium_term',
          label: '6 months to 2 years',
        },
        {
          value: 'long_term',
          label: 'Indefinite or permanent relocation',
        },
        {
          value: 'unsure',
          label: 'Not sure yet',
          flags: ['timeline_uncertain'],
        },
      ],
    },
  ],
};
