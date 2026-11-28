import { BRAND_IMAGES } from './brand';
import type { SrrvEditorialFaqItem } from '../lib/srrvPathway';

export interface SrrvSectionNavItem {
  id: string;
  label: string;
}

export const SRRV_SECTION_NAV: SrrvSectionNavItem[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'visa-options', label: 'Visa Options' },
  { id: 'requirements', label: 'Requirements' },
  { id: 'application', label: 'Application' },
  { id: 'costs', label: 'Costs' },
  { id: 'faqs', label: 'FAQs' },
];

export interface SrrvBenefitRow {
  index: string;
  title: string;
  description: string;
}

export const SRRV_BENEFIT_ROWS: SrrvBenefitRow[] = [
  {
    index: '01',
    title: 'Indefinite residency without repeated visa renewals',
    description:
      'Reside in the Philippines for as long as you choose under a special non-immigrant resident visa issued by the Bureau of Immigration upon Philippine Retirement Authority (PRA) endorsement — removing the cycle of recurring tourist visa extensions.',
  },
  {
    index: '02',
    title: 'Unrestricted multiple-entry travel privileges',
    description:
      'Leave and re-enter the Philippines whenever family, travel, or personal commitments call, without securing a Bureau of Immigration Emigration Clearance Certificate (ECC) for temporary departures.',
  },
  {
    index: '03',
    title: 'Streamlined PRA ID instead of BI Annual Reports',
    description:
      'SRRV holders are generally exempt from the Bureau of Immigration Annual Report and standard ACR I-Card cycle, carrying the official PRA SRRV ID card instead.',
  },
  {
    index: '04',
    title: 'Residency pathways for eligible family members',
    description:
      'Include your legally married spouse and unmarried dependent children under 21 years old. The base visa deposit covers the principal retiree and up to two eligible dependents.',
  },
  {
    index: '05',
    title: 'Practical residency, banking, and customs privileges',
    description:
      'Benefit from one-time customs duty and tax exemption on imported household goods and personal effects up to USD 7,000 within prescribed periods, Philippine travel tax exemption when staying under one year from last entry, local banking access, and eligibility to apply for a DOLE Alien Employment Permit (AEP) if you choose to work.',
  },
];

export type SrrvProgramTabId = 'classic-50' | 'classic-40' | 'courtesy';

export interface SrrvProgramDetail {
  id: SrrvProgramTabId;
  tabLabel: string;
  shortLabel: string;
  officialName: string;
  tagline: string;
  applicantProfile: string;
  ageRequirement: string;
  pensionRequirement: string;
  depositWithPension: string;
  depositWithoutPension: string;
  dependentsRule: string;
  conditions: string[];
  exceptions: string[];
}

export const SRRV_PROGRAMS: SrrvProgramDetail[] = [
  {
    id: 'classic-50',
    tabLabel: 'SRRV Classic (50+)',
    shortLabel: 'Classic · 50 & Above',
    officialName: 'SRRV Classic — Ages 50 and Above',
    tagline:
      'The primary residency track for established retirees aged 50 and above, with reduced deposit requirements for verified lifetime pensioners.',
    applicantProfile:
      'Foreign nationals aged 50 or older seeking indefinite residency in the Philippines, with or without a qualifying lifetime pension.',
    ageRequirement: '50 years old and above',
    pensionRequirement:
      'Optional — USD 800/month (single) or USD 1,000/month (couple) qualifying lifetime pension reduces the required deposit.',
    depositWithPension: 'USD 15,000',
    depositWithoutPension: 'USD 30,000',
    dependentsRule:
      'Base deposit covers the principal retiree plus up to two eligible dependents (spouse and unmarried children under 21). Each additional dependent typically requires an added USD 15,000 deposit.',
    conditions: [
      'Visa deposit must be remitted into a PRA-accredited Philippine depository bank from abroad (or per PRA-compliant local transfer rules for eligible funds).',
      'Eligible SRRV Classic deposits may be considered for conversion into approved Philippine investments, such as condominium units, subject to PRA rules and minimum retention thresholds.',
      'The deposit remains in the retiree’s name and is refundable upon formal SRRV cancellation and PRA exit clearance.',
    ],
    exceptions: [
      'Applies to citizens of countries with diplomatic relations with the Philippines, excluding restricted nationalities designated by DFA/BI.',
      'Foreign pension certificates must be apostilled or Philippine Embassy-authenticated prior to filing.',
    ],
  },
  {
    id: 'classic-40',
    tabLabel: 'SRRV Classic (40–49)',
    shortLabel: 'Classic · Ages 40–49',
    officialName: 'SRRV Classic — Ages 40 to 49 (Expanded SRRV)',
    tagline:
      'Designed for financially independent early retirees aged 40 to 49 establishing a long-term base in the Philippines under the Expanded SRRV framework.',
    applicantProfile:
      'Qualified foreign nationals aged 40 to 49 planning early retirement or long-term residence in the Philippines.',
    ageRequirement: '40 to 49 years old',
    pensionRequirement:
      'Optional — verifiable qualifying lifetime pension lowers the deposit threshold from USD 50,000 to USD 25,000.',
    depositWithPension: 'USD 25,000',
    depositWithoutPension: 'USD 50,000',
    dependentsRule:
      'Base deposit covers the principal applicant plus up to two eligible dependents. Additional eligible dependents typically require an added USD 15,000 deposit each.',
    conditions: [
      'Introduced under PRA’s modernized Expanded SRRV guidelines lowering the minimum qualifying age to 40.',
      'Visa deposit must be held in a PRA-designated bank account and documented by an official Bank Certificate of inward remittance.',
      'Previous categories such as SRRV Smile and Human Touch have been phased out for new enrollments.',
    ],
    exceptions: [
      'PRA implementing circulars for 40–49 thresholds are confirmed by Expath prior to remitting bank funds.',
      'Work in the Philippines remains separate and requires securing an Alien Employment Permit (AEP) from DOLE.',
    ],
  },
  {
    id: 'courtesy',
    tabLabel: 'SRRV Courtesy',
    shortLabel: 'Courtesy & Expanded',
    officialName: 'SRRV Courtesy & Expanded Courtesy',
    tagline:
      'A specialized track with a substantially reduced deposit for former Filipino citizens, retired diplomats, international organization officers, and qualifying retired military personnel.',
    applicantProfile:
      'Former Filipino citizens (40+), retired foreign diplomats, retired officers of recognized international organizations (such as UN or ADB), and qualified retired military personnel from countries with bilateral defense agreements with the Philippines.',
    ageRequirement: '40 years old and above (subject to specific courtesy sub-track)',
    pensionRequirement:
      'Not required for former Filipino citizens; certain 40–49 military or special courtesy sub-tracks may require documented monthly pension benefits of at least USD 1,000.',
    depositWithPension: 'USD 1,500',
    depositWithoutPension: 'USD 1,500 (if eligible)',
    dependentsRule:
      'Reduced USD 1,500 base deposit covers the principal applicant and up to two eligible dependents; additional dependents follow PRA supplemental deposit rules.',
    conditions: [
      'Former Filipino citizens must present official proof of prior Philippine citizenship (such as an old Philippine passport or PSA Birth Certificate).',
      'Retired military, diplomatic, or international organization applicants must provide verified retirement orders and qualifying service credentials.',
      'Annual PRA ID fees for select Courtesy brackets may qualify for reduced rates under PRA schedules.',
    ],
    exceptions: [
      'Eligibility for military Expanded Courtesy depends on bilateral defense agreements between the applicant’s home country and the Philippines.',
      'Exact sub-track documentation and pension thresholds are verified against active PRA circulars during consultation.',
    ],
  },
];

export interface SrrvDocumentGroup {
  id: string;
  title: string;
  subtitle: string;
  conditionalNote?: string;
  items: {
    id: string;
    label: string;
    detail?: string;
  }[];
}

export const SRRV_DOCUMENT_GROUPS: SrrvDocumentGroup[] = [
  {
    id: 'principal',
    title: 'Principal Applicant Core Documents',
    subtitle: 'Required for all principal SRRV applicants',
    items: [
      {
        id: 'passport',
        label: 'Original valid passport with valid Philippine entry visa or current authorized stay',
        detail: 'Your temporary stay must remain valid throughout PRA and BI evaluation.',
      },
      {
        id: 'pra-form',
        label: 'Duly accomplished PRA SRRV application form',
        detail: 'Prepared and verified alongside your Expath consultant before submission.',
      },
      {
        id: 'police-clearance',
        label: 'National police clearance from country of origin or recent residence',
        detail: 'Must be Apostilled (or Philippine Embassy-authenticated) and generally issued within 6 months of filing.',
      },
      {
        id: 'medical-clearance',
        label: 'PRA Medical Examination Clearance Certificate',
        detail: 'Completed on the standard PRA medical form by a licensed Philippine physician, or properly apostilled if taken abroad.',
      },
      {
        id: 'bank-cert',
        label: 'Bank Certification of Inward Remittance confirming the required PRA USD deposit',
        detail: 'Issued by the PRA-accredited Philippine depository bank after funds clear.',
      },
      {
        id: 'photos',
        label: 'Passport-size photographs meeting PRA specifications',
      },
    ],
  },
  {
    id: 'pension',
    title: 'Pension Documentation',
    subtitle: 'For pensioner SRRV Classic or applicable Courtesy sub-tracks',
    conditionalNote:
      'Only required when applying under a pension-reduced deposit tier (or 40–49 military courtesy sub-tracks requiring pension proof).',
    items: [
      {
        id: 'pension-cert',
        label: 'Official proof of qualifying lifetime monthly pension',
        detail: 'Must verify ongoing lifetime pension income (e.g., USD 800/month single or USD 1,000/month couple for SRRV Classic 50+) and carry Apostille or Embassy authentication.',
      },
    ],
  },
  {
    id: 'courtesy-docs',
    title: 'Courtesy & Former Filipino Credentials',
    subtitle: 'For SRRV Courtesy and Expanded Courtesy applicants',
    conditionalNote:
      'Applies only to former Filipino citizens, retired diplomats, international organization officers, or qualifying retired military personnel.',
    items: [
      {
        id: 'former-filipino',
        label: 'Proof of former Philippine citizenship',
        detail: 'Such as an old Philippine passport, PSA-issued Birth Certificate, or official record of prior Filipino citizenship.',
      },
      {
        id: 'service-retirement',
        label: 'Official military, diplomatic, or international organization retirement order',
        detail: 'Authenticated or apostilled proof of retirement and qualifying service tenure.',
      },
    ],
  },
  {
    id: 'dependents',
    title: 'Spouse & Eligible Dependents',
    subtitle: 'When enrolling family members alongside the principal retiree',
    conditionalNote:
      'Foreign civil registry certificates must be Apostilled or Philippine Embassy-authenticated. Marriages registered in the Philippines use PSA certificates.',
    items: [
      {
        id: 'marriage-cert',
        label: 'Apostilled Marriage Certificate (or PSA Marriage Certificate) for accompanying spouse',
      },
      {
        id: 'birth-certs',
        label: 'Apostilled Birth Certificate(s) for unmarried dependent children under 21 years old',
      },
      {
        id: 'dependent-clearances',
        label: 'Individual valid passports, medical clearances, and applicable police/NBI clearances for accompanying dependents',
        detail: 'Age thresholds for police clearances follow current PRA guidelines.',
      },
    ],
  },
  {
    id: 'conditional-local',
    title: 'Conditional & In-Country Clearances',
    subtitle: 'Triggered by length of prior stay in the Philippines',
    conditionalNote:
      'Expath reviews your passport entry stamps early so local clearances and interim extensions are sequenced cleanly.',
    items: [
      {
        id: 'nbi-clearance',
        label: 'Philippine NBI Clearance',
        detail: 'Required if you have stayed in the Philippines for more than 30 days prior to SRRV filing.',
      },
      {
        id: 'interim-9a',
        label: 'Current 9A Tourist Visa extension receipts (if applying inside the Philippines)',
        detail: 'Maintains uninterrupted legal stay while PRA and the Bureau of Immigration finalize your SRRV.',
      },
    ],
  },
];

export interface SrrvJourneyStage {
  number: string;
  shortTitle: string;
  headline: string;
  description: string;
  milestones: string[];
  coordinationNote: string;
  image: string;
  imageAlt: string;
}

export const SRRV_JOURNEY_STAGES: SrrvJourneyStage[] = [
  {
    number: '01',
    shortTitle: 'Assessment & Planning',
    headline: 'Clarify your qualifying track before you travel or remit funds.',
    description:
      'We review your age bracket, citizenship background, pension eligibility, and accompanying family members to identify your most suitable SRRV category and sequence which home-country documents need Apostille certification first.',
    milestones: [
      'Confirm Classic (50+ or 40–49) or Courtesy eligibility',
      'Map out apostille and authentication requirements from abroad',
      'Plan arrival timing and interim 9A stay coverage',
    ],
    coordinationNote:
      'Can be completed remotely before arrival or in person at our Cebu IT Park office.',
    image: BRAND_IMAGES.editorialArch,
    imageAlt:
      'Sunlit travertine architectural courtyard in Cebu representing calm initial planning',
  },
  {
    number: '02',
    shortTitle: 'Bank Deposit Remittance',
    headline: 'Open a PRA-accredited bank account and remit your visa deposit.',
    description:
      'We guide you through opening an account with a PRA-accredited Philippine depository bank and completing the required inward USD remittance from abroad so the bank can issue the official Bank Certificate required by PRA.',
    milestones: [
      'PRA-accredited bank introduction and account setup guidance',
      'Inward USD remittance verification from abroad',
      'Release of official Bank Certification for PRA dossier',
    ],
    coordinationNote:
      'The required deposit remains in your name — it is never paid to Expath.',
    image: BRAND_IMAGES.immigrationCare,
    imageAlt:
      'Quiet modern consultancy office desk representing banking and documentation review',
  },
  {
    number: '03',
    shortTitle: 'Medical & Clearances',
    headline: 'Complete your PRA medical exam and local clearances smoothly.',
    description:
      'Once in the Philippines, we help you schedule the PRA medical examination and Philippine NBI clearance (required for stays over 30 days), while keeping your interim 9A tourist visa extensions fully compliant.',
    milestones: [
      'PRA standard medical clearance completion',
      'NBI clearance coordination if staying beyond 30 days',
      'Interim 9A tourist visa extensions kept current during processing',
    ],
    coordinationNote:
      'Prevents last-minute stay lapses or repeat government office trips.',
    image: BRAND_IMAGES.heroCoast,
    imageAlt:
      'Sunlit Philippine coastal horizon representing settled life during preparation',
  },
  {
    number: '04',
    shortTitle: 'PRA Filing & BI Review',
    headline: 'Submit your complete dossier to PRA for Bureau of Immigration endorsement.',
    description:
      'Your assembled application, apostilled documents, clearances, and bank certificate are submitted to the Philippine Retirement Authority (such as PRA Cebu), where official PRA processing fees are settled and endorsement is transmitted to the Bureau of Immigration.',
    milestones: [
      'Pre-submission audit of all forms and apostilled civil records',
      'Formal filing at PRA and settlement of official PRA fees',
      'PRA endorsement and Bureau of Immigration adjudication tracking',
    ],
    coordinationNote:
      'Expath accompanies you to required personal appearances in Cebu and keeps you updated.',
    image: BRAND_IMAGES.working9g,
    imageAlt:
      'Modern Cebu City district skyline representing structured agency coordination',
  },
  {
    number: '05',
    shortTitle: 'Oath, Stamping & SRRV ID',
    headline: 'Receive your SRRV passport stamp and official PRA Retiree ID.',
    description:
      'Following Bureau of Immigration approval, you complete the retiree oath-taking, your passport is stamped with the Special Resident Retiree’s Visa, and PRA releases your official SRRV ID card — along with clear guidance on annual ID renewal.',
    milestones: [
      'Bureau of Immigration approval and SRRV passport implementation',
      'Release of official PRA SRRV ID card',
      'Post-approval briefing on annual renewal, banking, and travel privileges',
    ],
    coordinationNote:
      'Expath remains available for future annual renewals or SRRV cancellations with $0 agency fees.',
    image: BRAND_IMAGES.srrv,
    imageAlt:
      'Tranquil tropical Philippine terrace overlooking clear coastal waters representing life after approval',
  },
];

export const SRRV_EXPATH_SUPPORT_ITEMS = [
  {
    number: '01',
    title: 'Initial consultation & pathway review',
    description:
      'Honest evaluation of whether SRRV Classic, Courtesy, or another Philippine residency visa fits your age, pension, and family situation.',
  },
  {
    number: '02',
    title: 'Document & apostille preparation guidance',
    description:
      'Clear checklists covering foreign police clearances, pension letters, marriage/birth records, and PRA medical forms before you file.',
  },
  {
    number: '03',
    title: 'PRA-accredited bank & clearance coordination',
    description:
      'Practical guidance navigating bank deposit certificates, NBI clearances, and clinic scheduling in Cebu without guesswork.',
  },
  {
    number: '04',
    title: 'In-person PRA Cebu & BI accompaniment',
    description:
      'Hands-on presence with you during required filings, appearances, and document releases — or courier/online coordination for retirees living outside Cebu.',
  },
  {
    number: '05',
    title: 'Consistent progress updates',
    description:
      'Plain-language status updates while your dossier moves through PRA evaluation and Bureau of Immigration endorsement.',
  },
  {
    number: '06',
    title: 'Interim stay & post-approval continuity',
    description:
      'Coordination of interim 9A tourist extensions while pending, plus ongoing support for SRRV renewals and eventual cancellations.',
  },
] as const;

export const SRRV_EDITORIAL_FAQS: SrrvEditorialFaqItem[] = [
  {
    id: 'apply-on-tourist',
    topic: 'process-residency',
    topicLabel: 'Timing & Residency',
    question: 'Can I apply for the SRRV while already in the Philippines on a tourist visa?',
    answer:
      'Yes. Most applicants enter the Philippines as temporary visitors, complete their PRA medical examination, NBI clearance (if applicable), and PRA-accredited bank account setup locally, while maintaining valid 9A tourist visa extensions until the SRRV is approved and stamped.',
  },
  {
    id: 'expath-zero-fee',
    topic: 'costs',
    topicLabel: 'Deposits & Fees',
    question: 'Does Expath really charge $0 in agency fees for SRRV processing?',
    answer:
      'Yes. As an official Accredited Marketer of the Philippine Retirement Authority (PRA), Expath Philippines handles SRRV applications, renewals, and cancellations without charging an agency processing fee. Official government PRA fees, your required refundable bank deposit, medical and clearance charges, and separate Bureau of Immigration transactions such as interim 9A tourist extensions remain the direct responsibility of the applicant.',
  },
  {
    id: 'minimum-age-and-programs',
    topic: 'eligibility',
    topicLabel: 'Eligibility & Programs',
    question: 'What is the current minimum age and which SRRV categories are still open?',
    answer:
      'Under PRA’s modernized Expanded SRRV framework, the minimum qualifying age for principal applicants is 40 years old. Current new enrollments center on SRRV Classic (separate deposit tiers for ages 40–49 and 50+) and SRRV Courtesy / Expanded Courtesy. Earlier categories such as SRRV Smile and Human Touch have been phased out for new applications.',
  },
  {
    id: 'deposit-refundable',
    topic: 'costs',
    topicLabel: 'Deposits & Fees',
    question: 'Is the SRRV visa deposit a non-refundable government fee?',
    answer:
      'No. The visa deposit is placed in a PRA-designated bank account in your own name and remains your money. If you later decide to leave the SRRV program, the deposit is refundable upon formal SRRV cancellation and completion of PRA exit procedures.',
  },
  {
    id: 'deposit-conversion',
    topic: 'costs',
    topicLabel: 'Deposits & Fees',
    question: 'Can my SRRV Classic deposit be converted into a Philippine investment?',
    answer:
      'Eligible SRRV Classic deposits may be considered for conversion into approved Philippine investments, such as purchasing a condominium unit or long-term lease, subject to active PRA investment conversion rules and required minimum retention thresholds. Our consultants verify current conversion guidelines with PRA before you commit funds.',
  },
  {
    id: 'family-dependents',
    topic: 'family-travel',
    topicLabel: 'Travel & Family',
    question: 'Can my spouse and children join me under my SRRV application?',
    answer:
      'Yes. Your legally married spouse and unmarried dependent children under 21 years old may be included. The base visa deposit covers the principal retiree plus up to two eligible dependents; each additional eligible dependent typically requires an added USD 15,000 visa deposit, plus PRA’s per-dependent application fee.',
  },
  {
    id: 'travel-and-ecc',
    topic: 'family-travel',
    topicLabel: 'Travel & Family',
    question: 'Do SRRV holders need an Emigration Clearance Certificate (ECC) when traveling abroad?',
    answer:
      'No. Active SRRV holders enjoy unrestricted multiple-entry travel privileges and are exempt from securing an ECC for temporary international departures, as well as exempt from Philippine travel tax when their stay since last entry has been under one year.',
  },
  {
    id: 'processing-timeline',
    topic: 'process-residency',
    topicLabel: 'Timing & Residency',
    question: 'How long does the SRRV application typically take?',
    answer:
      'Processing duration depends on how quickly your home-country documents are apostilled, bank remittance clearance timing, and current PRA and Bureau of Immigration queues. Once a complete dossier is filed, processing typically spans several weeks to a couple of months. Because government agencies control adjudication, no consultancy can guarantee an exact approval date.',
  },
  {
    id: 'work-or-business',
    topic: 'process-residency',
    topicLabel: 'Timing & Residency',
    question: 'Can SRRV holders work or invest in a business in the Philippines?',
    answer:
      'Yes, with proper authorization. SRRV holders may take local employment after obtaining an Alien Employment Permit (AEP) from the Department of Labor and Employment (DOLE), or invest in Philippine businesses in accordance with Philippine foreign ownership laws.',
  },
  {
    id: 'maintaining-and-cancellation',
    topic: 'process-residency',
    topicLabel: 'Timing & Residency',
    question: 'What obligations apply after approval, and what if my plans change later?',
    answer:
      'To maintain active SRRV status, retirees keep the required visa deposit intact (or in an approved converted investment) and renew their PRA SRRV ID annually. Unlike standard BI visa holders, SRRV residents do not file the BI Annual Report. If your circumstances change, you may formally cancel the SRRV through PRA to downgrade or depart and recover your visa deposit.',
  },
];

export const SRRV_FAQ_TOPICS = [
  { id: 'all', label: 'All Topics' },
  { id: 'eligibility', label: 'Eligibility & Programs' },
  { id: 'costs', label: 'Deposits & Fees' },
  { id: 'family-travel', label: 'Travel & Family' },
  { id: 'process-residency', label: 'Timing & Residency' },
] as const;
