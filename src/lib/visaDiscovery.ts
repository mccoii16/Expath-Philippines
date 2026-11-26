export type StayGoalId =
  | 'retirement'
  | 'marriage-family'
  | 'employment'
  | 'tourism'
  | 'immigration-concern'
  | 'leaving-philippines';

export interface StayGoalOption {
  id: StayGoalId;
  label: string;
  shortNote: string;
  primaryServiceSlug: string;
  secondaryServiceSlugs: string[];
  guidanceSummary: string;
  keyConsiderations: string[];
  consultationPrefill: string;
}

export const STAY_GOAL_OPTIONS: StayGoalOption[] = [
  {
    id: 'retirement',
    label: 'Retirement',
    shortNote: 'Long-term living in the Philippines for ages 40+',
    primaryServiceSlug: 'srrv-retirement-visa',
    secondaryServiceSlugs: ['9a-tourist-visa-extension'],
    guidanceSummary:
      'The Special Resident Retiree’s Visa (SRRV) is commonly explored by foreign nationals and former Filipino citizens aged 40 and above seeking indefinite residency and multiple-entry freedom.',
    keyConsiderations: [
      'Deposit tiers vary by age (40–49 vs. 50+), pension status, or Courtesy eligibility.',
      'Many retirees enter on a 9(a) tourist stay and maintain extensions while PRA processes the SRRV.',
      'As an official PRA Accredited Marketer, Expath assists with SRRV applications with $0 agency fee.',
    ],
    consultationPrefill: 'SRRV Retirement Visa',
  },
  {
    id: 'marriage-family',
    label: 'Marriage or family',
    shortNote: 'Residency for foreign spouses of Filipino citizens',
    primaryServiceSlug: '13a-marriage-visa',
    secondaryServiceSlugs: ['9a-tourist-visa-extension'],
    guidanceSummary:
      'Foreign nationals legally married to a Filipino citizen generally consider the 13(a) Non-Quota Immigrant Visa, progressing from a 1-year probationary period to permanent residency.',
    keyConsiderations: [
      'Requires a PSA Marriage Certificate or PSA-authenticated Report of Marriage plus nationality reciprocity.',
      '13(a) holders are generally exempt from obtaining a DOLE AEP to work in the Philippines.',
      'Maintain active 9(a) tourist visa extensions throughout Bureau of Immigration evaluation.',
    ],
    consultationPrefill: '13A Marriage Visa',
  },
  {
    id: 'employment',
    label: 'Employment',
    shortNote: 'Working for a Philippine-registered company',
    primaryServiceSlug: '9g-working-visa',
    secondaryServiceSlugs: ['visa-downgrade'],
    guidanceSummary:
      'Professionals sponsored by a Philippine corporation typically pursue a 9(g) Pre-Arranged Employment Visa paired with a DOLE Alien Employment Permit (AEP).',
    keyConsiderations: [
      'Requires a duly registered Philippine sponsoring employer — cannot be self-sponsored.',
      'A Provisional Work Permit (PWP) may bridge onboarding while the 9(g) is under BI review.',
      'If changing Philippine employers, a Visa Downgrade of the prior 9(g) is required first.',
    ],
    consultationPrefill: '9G Working Visa',
  },
  {
    id: 'tourism',
    label: 'Tourism',
    shortNote: 'Extending an authorized holiday or exploratory stay',
    primaryServiceSlug: '9a-tourist-visa-extension',
    secondaryServiceSlugs: ['ecc'],
    guidanceSummary:
      'Visitors wishing to remain beyond their initial entry stamp extend their 9(a) Temporary Visitor status in 1-, 2-, or 6-month increments through the Bureau of Immigration.',
    keyConsiderations: [
      'Stays exceeding 59 continuous days require a mandatory Tourist ACR I-Card.',
      'General stay caps reach up to 36 months (visa-free) or 24 months (visa-required), subject to BI approval.',
      'If staying 6 months or longer, plan ahead for an ECC-A prior to departing the Philippines.',
    ],
    consultationPrefill: '9A Tourist Visa Extension',
  },
  {
    id: 'immigration-concern',
    label: 'Resolving an immigration concern',
    shortNote: 'Overstays, lapsed visas, or adverse BI notices',
    primaryServiceSlug: 'motion-for-reconsideration',
    secondaryServiceSlugs: ['visa-downgrade', '9a-tourist-visa-extension'],
    guidanceSummary:
      'When facing an overstay, lapsed sponsorship, or adverse Bureau of Immigration ruling, a confidential case review determines whether a Motion for Reconsideration, Visa Downgrade, or regularization filing applies.',
    keyConsiderations: [
      'Filing an MR does not automatically reverse an immigration ruling — BI discretion always applies.',
      'Prompt action prevents compounding fines and protects future travel or visa eligibility.',
      'If an employment or resident visa has ended, a Visa Downgrade may be required alongside penalty assessment.',
    ],
    consultationPrefill: 'Motion for Reconsideration',
  },
  {
    id: 'leaving-philippines',
    label: 'Leaving the Philippines',
    shortNote: 'Exit clearance after 6+ months or a visa cancellation',
    primaryServiceSlug: 'ecc',
    secondaryServiceSlugs: ['visa-downgrade'],
    guidanceSummary:
      'Departing foreign nationals who stayed 6 months or more on a tourist visa — or who recently downgraded or cancelled a long-term visa — typically require an Emigration Clearance Certificate (ECC-A) prior to flight departure.',
    keyConsiderations: [
      'ECC-A cannot be processed at the airport; personal appearance at a BI office is mandatory.',
      'Apply well ahead of departure (at least 72 hours minimum, ideally 7–14 days pre-flight).',
      'If leaving after ending 9(g) employment, complete a Visa Downgrade before filing for ECC-A.',
    ],
    consultationPrefill: 'ECC Exit Clearance',
  },
];

export const DISCOVERY_DISCLAIMER =
  'Preliminary guidance only — not a formal determination of eligibility. Final visa qualifications, documentary requirements, and approvals are determined exclusively by the relevant Philippine government agencies.';

export function getStayGoalRecommendation(goalId: StayGoalId): StayGoalOption {
  const match = STAY_GOAL_OPTIONS.find((item) => item.id === goalId);
  return match ?? STAY_GOAL_OPTIONS[0];
}
