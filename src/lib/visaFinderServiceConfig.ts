import { SERVICE_IMAGES, type ServiceSlug } from '../data/serviceImages';

export interface OfficialSourceReference {
  agency: string;
  url: string;
}

export interface VisaFinderServiceConfig {
  id: ServiceSlug;
  code: string;
  officialName: string;
  shortTitle: string;
  consultationOption: string;
  shortDescription: string;
  relevantCircumstances: string[];
  verifiedEligibilityConsiderations: string[];
  conditionalRequirements: string[];
  uncertaintyFlags: string[];
  servicePageUrl: string;
  image: {
    src: string;
    alt: string;
    width: number;
    height: number;
    objectPosition: string;
  };
  officialSources: OfficialSourceReference[];
  lastVerifiedDate: string;
}

const OFFICIAL_SOURCES = {
  PRA: {
    agency: 'Philippine Retirement Authority (PRA)',
    url: 'https://pra.gov.ph/',
  },
  BI: {
    agency: 'Bureau of Immigration (BI)',
    url: 'https://immigration.gov.ph/',
  },
  DOLE: {
    agency: 'Department of Labor and Employment (DOLE)',
    url: 'https://www.dole.gov.ph/',
  },
} as const;

export const VISA_FINDER_SERVICES: Record<ServiceSlug, VisaFinderServiceConfig> = {
  'srrv-retirement-visa': {
    id: 'srrv-retirement-visa',
    code: 'SRRV',
    officialName: "Special Resident Retiree's Visa (SRRV)",
    shortTitle: 'SRRV Retirement Visa',
    consultationOption: 'SRRV Retirement Visa',
    shortDescription:
      'An indefinite-stay, multiple-entry resident visa endorsed by the Philippine Retirement Authority (PRA) and issued by the Bureau of Immigration for qualified foreign retirees and former Filipino citizens.',
    relevantCircumstances: [
      'Planning long-term retirement or extended multi-year living in the Philippines',
      'Foreign nationals and former Filipino citizens seeking indefinite residency without recurring tourist extensions',
      'Applicants looking to include a legally married spouse or eligible dependents under a single retirement program',
    ],
    verifiedEligibilityConsiderations: [
      'Program categories — such as SRRV Classic and SRRV Courtesy / Expanded Courtesy — carry distinct age, pension, background, and visa deposit rules set by the Philippine Retirement Authority.',
      'Applicants must satisfy police/NBI background clearance, medical examination, and valid entry status requirements.',
      'Former Filipino citizens and certain retired diplomatic, international organization, or military personnel may qualify for specialized Courtesy tracks subject to PRA verification.',
    ],
    conditionalRequirements: [
      'Applicable USD time deposit remitted through a PRA-accredited bank according to current PRA circulars',
      'Apostilled or authenticated civil registry and police clearance documents',
      'Maintenance of valid underlying Philippine entry status while PRA and BI evaluation is underway',
    ],
    uncertaintyFlags: [
      'Exact deposit thresholds, age brackets, and pension qualifications are set by current PRA circulars and must be confirmed individually.',
      'Certain nationalities or special courtesy categories require direct verification prior to filing.',
    ],
    servicePageUrl: '/services/srrv-retirement-visa',
    image: {
      src: SERVICE_IMAGES['srrv-retirement-visa'].src,
      alt: SERVICE_IMAGES['srrv-retirement-visa'].alt,
      width: SERVICE_IMAGES['srrv-retirement-visa'].width,
      height: SERVICE_IMAGES['srrv-retirement-visa'].height,
      objectPosition: SERVICE_IMAGES['srrv-retirement-visa'].portraitPosition,
    },
    officialSources: [OFFICIAL_SOURCES.PRA, OFFICIAL_SOURCES.BI],
    lastVerifiedDate: '2026-12-01',
  },

  '13a-marriage-visa': {
    id: '13a-marriage-visa',
    code: '13A',
    officialName: '13(a) Non-Quota Immigrant Visa by Marriage',
    shortTitle: '13A Marriage Visa',
    consultationOption: '13A Marriage Visa',
    shortDescription:
      'A permanent residency pathway under Section 13(a) of the Philippine Immigration Act for eligible foreign nationals legally married to a Philippine citizen.',
    relevantCircumstances: [
      'Foreign nationals legally married to a Filipino citizen planning to reside long-term in the Philippines',
      'Holders of a probationary 13(a) visa preparing to convert to permanent 13(a) status',
    ],
    verifiedEligibilityConsiderations: [
      'The marriage must be legally valid and recognized under Philippine law, supported by a PSA Marriage Certificate or a registered Report of Marriage if solemnized abroad.',
      'Nationality reciprocity applies: the foreign spouse must be a national of a country granting reciprocal permanent residency or immigration privileges to Filipino citizens.',
      'In-country Bureau of Immigration petitions typically begin with a probationary period before amendment to permanent status.',
    ],
    conditionalRequirements: [
      'Joint petition by the Filipino citizen spouse and the foreign applicant',
      'Clean Bureau of Immigration and NBI clearance standing where applicable',
      'Continuous valid temporary stay while the Bureau of Immigration evaluates the petition',
    ],
    uncertaintyFlags: [
      'Citizenship reciprocity eligibility varies by nationality and must be checked against current Bureau of Immigration lists.',
      'Unregistered foreign marriages or alternative spousal arrangements may require separate preliminary steps or another immigration category.',
    ],
    servicePageUrl: '/services/13a-marriage-visa',
    image: {
      src: SERVICE_IMAGES['13a-marriage-visa'].src,
      alt: SERVICE_IMAGES['13a-marriage-visa'].alt,
      width: SERVICE_IMAGES['13a-marriage-visa'].width,
      height: SERVICE_IMAGES['13a-marriage-visa'].height,
      objectPosition: SERVICE_IMAGES['13a-marriage-visa'].portraitPosition,
    },
    officialSources: [OFFICIAL_SOURCES.BI],
    lastVerifiedDate: '2026-12-01',
  },

  '9g-working-visa': {
    id: '9g-working-visa',
    code: '9G',
    officialName: '(9G) Pre-Arranged Employment Visa',
    shortTitle: '9G Working Visa',
    consultationOption: '9G Working Visa',
    shortDescription:
      'An employer-sponsored commercial employment visa issued by the Bureau of Immigration for foreign professionals working for a Philippine-registered entity, coordinated alongside DOLE employment authorization.',
    relevantCircumstances: [
      'Foreign professionals, specialists, or executives with a confirmed Philippine-registered sponsoring employer',
      'Existing (9G) visa holders preparing for renewal with their sponsoring employer',
    ],
    verifiedEligibilityConsiderations: [
      'A (9G) commercial employment visa requires sponsorship by a duly registered Philippine company; it cannot be self-sponsored.',
      'Commercial (9G) petitions generally require an Alien Employment Permit (AEP) from the Department of Labor and Employment (DOLE), or a verified exemption where applicable.',
      'A temporary visitor or tourist visa does not authorize gainful employment in the Philippines.',
    ],
    conditionalRequirements: [
      'Active corporate registrations, permits, and employment contract from the petitioning Philippine company',
      'DOLE Alien Employment Permit (AEP) filing and labor market test compliance where required',
      'Separate interim work authorization (such as a Provisional Work Permit) if duties begin while the (9G) petition is pending',
    ],
    uncertaintyFlags: [
      'Changing employers typically requires canceling the existing AEP and addressing the current (9G) status before filing under a new sponsor.',
      'Remote work, self-employment, or investment-based roles do not automatically qualify for a standard (9G) visa and require individualized review.',
    ],
    servicePageUrl: '/services/9g-working-visa',
    image: {
      src: SERVICE_IMAGES['9g-working-visa'].src,
      alt: SERVICE_IMAGES['9g-working-visa'].alt,
      width: SERVICE_IMAGES['9g-working-visa'].width,
      height: SERVICE_IMAGES['9g-working-visa'].height,
      objectPosition: SERVICE_IMAGES['9g-working-visa'].portraitPosition,
    },
    officialSources: [OFFICIAL_SOURCES.BI, OFFICIAL_SOURCES.DOLE],
    lastVerifiedDate: '2026-12-01',
  },

  '9a-tourist-visa-extension': {
    id: '9a-tourist-visa-extension',
    code: '9A',
    officialName: '9(a) Temporary Visitor / Tourist Visa Extension',
    shortTitle: '9A Tourist Visa Extension',
    consultationOption: '9A Tourist Visa Extension',
    shortDescription:
      'Bureau of Immigration extensions allowing eligible foreign visitors to maintain lawful temporary stay beyond their initial visa-free or 9(a) entry period.',
    relevantCircumstances: [
      'Temporary visitors currently inside the Philippines whose authorized stay is valid and who wish to stay longer',
      'Visitors maintaining lawful interim status while preparing for a long-term residency or employment filing',
    ],
    verifiedEligibilityConsiderations: [
      'Extension increments, documentary checks, and maximum allowable cumulative stay depend on the visitor’s nationality, entry classification, and current Bureau of Immigration guidelines.',
      'Extended temporary stays beyond initial short-term periods trigger additional Bureau of Immigration requirements such as the Alien Certificate of Registration (ACR I-Card).',
      'Extensions must be filed before the current authorized stay expires to avoid overstay penalties or administrative complications.',
    ],
    conditionalRequirements: [
      'Valid passport meeting Philippine immigration validity rules',
      'Clean Bureau of Immigration record with current authorized stay',
      'Compliance with applicable ACR I-Card and extended-stay clearance requirements',
    ],
    uncertaintyFlags: [
      'An expired authorized stay cannot be assumed to be resolvable through a routine extension alone and requires case-specific Bureau of Immigration review.',
      'Exact maximum stay durations and multi-month extension availability vary by nationality and BI office discretion.',
    ],
    servicePageUrl: '/services/9a-tourist-visa-extension',
    image: {
      src: SERVICE_IMAGES['9a-tourist-visa-extension'].src,
      alt: SERVICE_IMAGES['9a-tourist-visa-extension'].alt,
      width: SERVICE_IMAGES['9a-tourist-visa-extension'].width,
      height: SERVICE_IMAGES['9a-tourist-visa-extension'].height,
      objectPosition: SERVICE_IMAGES['9a-tourist-visa-extension'].portraitPosition,
    },
    officialSources: [OFFICIAL_SOURCES.BI],
    lastVerifiedDate: '2026-12-01',
  },

  'motion-for-reconsideration': {
    id: 'motion-for-reconsideration',
    code: 'MR',
    officialName: 'Motion for Reconsideration (MR)',
    shortTitle: 'Motion for Reconsideration',
    consultationOption: 'Motion for Reconsideration',
    shortDescription:
      'A formal Bureau of Immigration petition requesting review of an adverse immigration ruling, specific prolonged overstay order, or administrative status action where permitted under BI rules.',
    relevantCircumstances: [
      'Applicants who have received an adverse Bureau of Immigration decision or denial within a reviewable timeframe',
      'Complex overstay or status regularization cases where the Bureau of Immigration specifically requires a formal petition for reconsideration',
    ],
    verifiedEligibilityConsiderations: [
      'Not every overstay or immigration concern requires or qualifies for a Motion for Reconsideration; the appropriate remedy depends on the exact Bureau of Immigration record and order.',
      'Strict statutory or administrative filing windows often apply after an adverse Bureau of Immigration ruling.',
      'All Motions for Reconsideration are adjudicated solely by the Bureau of Immigration, with no guarantee of approval or reversal.',
    ],
    conditionalRequirements: [
      'Complete documentary review of prior BI receipts, orders, passport stamps, and any official notices',
      'Factual explanation and supporting evidence addressing the Bureau of Immigration’s findings',
      'Settlement of applicable Bureau of Immigration administrative fees or assessments where directed',
    ],
    uncertaintyFlags: [
      'Every adverse action or prolonged overstay requires individualized verification of the official BI record before selecting a filing path.',
      'Imminent filing deadlines or orders to leave require prompt direct coordination with Expath and the Bureau of Immigration.',
    ],
    servicePageUrl: '/services/motion-for-reconsideration',
    image: {
      src: SERVICE_IMAGES['motion-for-reconsideration'].src,
      alt: SERVICE_IMAGES['motion-for-reconsideration'].alt,
      width: SERVICE_IMAGES['motion-for-reconsideration'].width,
      height: SERVICE_IMAGES['motion-for-reconsideration'].height,
      objectPosition: SERVICE_IMAGES['motion-for-reconsideration'].portraitPosition,
    },
    officialSources: [OFFICIAL_SOURCES.BI],
    lastVerifiedDate: '2026-12-01',
  },

  'visa-downgrade': {
    id: 'visa-downgrade',
    code: 'DG',
    officialName: 'Visa Downgrade (Conversion to Temporary Visitor Status)',
    shortTitle: 'Visa Downgrade',
    consultationOption: 'Visa Downgrade',
    shortDescription:
      'A formal Bureau of Immigration procedure converting an expired, terminated, or no-longer-needed long-term visa (such as a 9G employment visa) back to 9(a) temporary visitor status.',
    relevantCircumstances: [
      'Foreign employees whose Philippine employment or sponsorship has ended or is changing to a different employer',
      'Holders of employer-sponsored or other long-term visas transitioning to a different immigration category or preparing for final departure',
    ],
    verifiedEligibilityConsiderations: [
      'Employer-sponsored visas such as the (9G) are tied to a specific sponsoring company; when employment ends or sponsorship changes, formally downgrading the visa and addressing the AEP may be required.',
      'Whether a downgrade is the proper step depends on the visa type, validity dates, employer release documentation, and your next immigration plan.',
      'Departing or filing under a new sponsor without properly addressing an existing long-term visa can create Bureau of Immigration compliance issues.',
    ],
    conditionalRequirements: [
      'Supporting corporate release, termination, or cancellation documents from the previous sponsoring entity where applicable',
      'Cancellation or coordination of any linked DOLE Alien Employment Permit (AEP) when downgrading an employment visa',
      'Clearance of any applicable departure or Order to Leave requirements depending on the downgrade outcome',
    ],
    uncertaintyFlags: [
      'Not every visa transition or sponsorship change automatically requires the same downgrade procedure; current validity and BI records must be reviewed first.',
      'Timing between downgrade approval, temporary stay extensions, departure clearance, or a new visa petition must be sequenced carefully.',
    ],
    servicePageUrl: '/services/visa-downgrade',
    image: {
      src: SERVICE_IMAGES['visa-downgrade'].src,
      alt: SERVICE_IMAGES['visa-downgrade'].alt,
      width: SERVICE_IMAGES['visa-downgrade'].width,
      height: SERVICE_IMAGES['visa-downgrade'].height,
      objectPosition: SERVICE_IMAGES['visa-downgrade'].portraitPosition,
    },
    officialSources: [OFFICIAL_SOURCES.BI, OFFICIAL_SOURCES.DOLE],
    lastVerifiedDate: '2026-12-01',
  },

  ecc: {
    id: 'ecc',
    code: 'ECC',
    officialName: 'Emigration Clearance Certificate (ECC)',
    shortTitle: 'ECC Exit Clearance',
    consultationOption: 'ECC Exit Clearance',
    shortDescription:
      'A Bureau of Immigration clearance confirming that a departing foreign national has no pending immigration obligations or derogatory record in the Philippines when required for international exit.',
    relevantCircumstances: [
      'Temporary visitors departing the Philippines after an extended stay (commonly six months or more)',
      'Holders of eligible immigrant or non-immigrant visas (such as 13A or 9G) departing temporarily or permanently under ECC-B / re-entry or cancellation procedures',
      'Foreign nationals departing following a visa downgrade or cancellation order',
    ],
    verifiedEligibilityConsiderations: [
      'Not every departing foreign national requires an ECC; applicability depends on your visa classification, cumulative stay duration, and whether you are leaving temporarily or permanently.',
      'Under Bureau of Immigration rules, ECC-A generally applies to certain temporary visitors departing after extended stays or downgraded/cancelled visa holders, whereas ECC-B generally applies to holders of valid immigrant or non-immigrant visas with valid ACR I-Cards who are leaving temporarily and returning.',
      'Some visa categories — such as active SRRV holders departing temporarily — follow distinct PRA/BI rules and are generally exempt from standard temporary-departure ECC requirements, subject to current verification.',
    ],
    conditionalRequirements: [
      'Valid passport, updated authorized stay receipts, and valid ACR I-Card where applicable',
      'Biometrics and Bureau of Immigration clearance processing ahead of the flight date for ECC-A filings',
      'Confirmation of current BI airport vs. district office filing rules prior to travel',
    ],
    uncertaintyFlags: [
      'ECC validity windows and airport vs. BI office filing eligibility are strictly enforced by the Bureau of Immigration.',
      'Approaching departure dates with uncertain clearance requirements or expired stays require immediate verification.',
    ],
    servicePageUrl: '/services/ecc',
    image: {
      src: SERVICE_IMAGES.ecc.src,
      alt: SERVICE_IMAGES.ecc.alt,
      width: SERVICE_IMAGES.ecc.width,
      height: SERVICE_IMAGES.ecc.height,
      objectPosition: SERVICE_IMAGES.ecc.portraitPosition,
    },
    officialSources: [OFFICIAL_SOURCES.BI],
    lastVerifiedDate: '2026-12-01',
  },
};

export const VISA_FINDER_SERVICE_LIST: VisaFinderServiceConfig[] =
  Object.values(VISA_FINDER_SERVICES);
