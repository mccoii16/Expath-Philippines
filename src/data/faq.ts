export interface FAQItem {
  id: string;
  category: 'General' | 'Residency' | 'Work & Travel' | 'Compliance';
  question: string;
  answer: string;
  relatedPath?: string;
  relatedLabel?: string;
}

export const HOMEPAGE_FAQS: FAQItem[] = [
  {
    id: 'which-visa',
    category: 'General',
    question: 'Which Philippine visa should I apply for?',
    answer:
      'Your ideal visa depends on your purpose and eligibility. Retirees aged 40 and above typically explore the Special Resident Retiree’s Visa (SRRV); foreign nationals legally married to Filipino citizens look at the 13(a) Marriage Visa; professionals hired by Philippine corporations require a 9(g) Working Visa with a DOLE AEP; and visitors extending a short or exploratory stay use 9(a) Tourist Visa Extensions.',
    relatedPath: '/services',
    relatedLabel: 'Compare all visa services',
  },
  {
    id: 'apply-in-philippines',
    category: 'General',
    question: 'Can I apply while already in the Philippines?',
    answer:
      'Yes. In most cases, eligible foreign nationals enter the Philippines on a temporary visitor (9A) status and file in-country for an SRRV through PRA or a visa conversion (such as 13A or 9G) through the Bureau of Immigration, provided they maintain an active authorized stay throughout processing.',
  },
  {
    id: 'extend-tourist-visa',
    category: 'Work & Travel',
    question: 'Can I extend my tourist visa?',
    answer:
      'Yes. Eligible visa-free visitors can apply for an initial 29-day waiver followed by 1-, 2-, or 6-month extensions (up to a general cumulative limit of 36 months for visa-free nationals and 24 months for visa-required nationals, subject to Bureau of Immigration approval). Stays exceeding 59 days require a Tourist ACR I-Card.',
    relatedPath: '/services/9a-tourist-visa-extension',
    relatedLabel: 'Explore 9A Tourist Extensions',
  },
  {
    id: 'work-on-visa',
    category: 'Work & Travel',
    question: 'Can I work while holding a Philippine visa?',
    answer:
      'Work authorization depends strictly on visa classification. A 9(a) tourist visa does not permit local employment. Corporate employees need a 9(g) Working Visa paired with a DOLE Alien Employment Permit (or an approved Provisional Work Permit while pending). Holders of a 13(a) Marriage Visa may generally work without an AEP, while SRRV holders require a DOLE AEP to work locally.',
    relatedPath: '/services/9g-working-visa',
    relatedLabel: 'Explore 9G Working Visa',
  },
  {
    id: 'processing-time',
    category: 'General',
    question: 'How long does a visa application take?',
    answer:
      'Timelines vary significantly by visa type and agency workload. Routine 9(a) tourist extensions may be completed in days, whereas long-term filings such as SRRV, 13(a) Marriage Visas, and DOLE AEP + 9(g) Working Visas typically take between several weeks and 2 to 4 months from complete document submission.',
  },
  {
    id: 'visa-expires',
    category: 'Compliance',
    question: 'What happens if my visa expires?',
    answer:
      'Allowing a visa or authorized stay to lapse triggers Bureau of Immigration overstay fines, accumulated extension arrears, and administrative penalties. Longer overstays or lapsed long-term visas may require a formal Motion for Reconsideration or Visa Downgrade before you can regularize your stay or depart cleanly.',
    relatedPath: '/services/motion-for-reconsideration',
    relatedLabel: 'Learn about Motion for Reconsideration',
  },
  {
    id: 'exit-clearance',
    category: 'Compliance',
    question: 'When is an exit clearance (ECC) required?',
    answer:
      'A Regular Emigration Clearance Certificate (ECC-A) is required prior to international departure for 9(a) tourists who have stayed continuously for 6 months or more, as well as foreign nationals who have downgraded or expired immigrant/non-immigrant visas. Active 13(a) and 9(g) holders departing temporarily require an ECC-B.',
    relatedPath: '/services/ecc',
    relatedLabel: 'Explore ECC Exit Clearance',
  },
  {
    id: 'how-expath-assists',
    category: 'General',
    question: 'How can Expath assist with my application?',
    answer:
      'Expath Philippine Visa Consultancy provides personalized eligibility assessment, document review, interim tourist extension tracking, PRA and Bureau of Immigration filing coordination, and in-person accompaniment to government offices in Cebu. As an official PRA Accredited Marketer, we also assist with SRRV applications with zero agency fees.',
    relatedPath: '/contact',
    relatedLabel: 'Book a Consultation',
  },
];

export const EXTENDED_FAQS: FAQItem[] = [
  ...HOMEPAGE_FAQS,
  {
    id: 'srrv-age-update',
    category: 'Residency',
    question: 'What is the current minimum age for the Philippine SRRV?',
    answer:
      'Under the Philippine Retirement Authority’s Expanded SRRV framework, the minimum qualifying age is 40 years old for SRRV Classic and SRRV Courtesy/Expanded Courtesy tracks, with required visa deposit tiers varying by age bracket (40–49 vs. 50+) and pension or courtesy qualification.',
    relatedPath: '/services/srrv-retirement-visa',
    relatedLabel: 'Read SRRV Guide',
  },
  {
    id: '13a-probationary',
    category: 'Residency',
    question: 'Is the 13A Marriage Visa immediately permanent?',
    answer:
      'When filed in the Philippines through the Bureau of Immigration, the 13(a) visa is initially granted on a one-year probationary basis. Prior to the expiry of that first year, the couple applies to amend the status to Permanent Residency.',
    relatedPath: '/services/13a-marriage-visa',
    relatedLabel: 'Read 13A Marriage Visa Guide',
  },
  {
    id: 'annual-report',
    category: 'Compliance',
    question: 'What is the Bureau of Immigration Annual Report?',
    answer:
      'Most registered foreign nationals holding immigrant or non-immigrant visas with an ACR I-Card (such as 13A and 9G holders) must report to the Bureau of Immigration within the first 60 days of every calendar year. Active SRRV holders are generally exempt from the BI Annual Report.',
  },
  {
    id: 'downgrade-timing',
    category: 'Compliance',
    question: 'When should I initiate a Visa Downgrade after leaving a job?',
    answer:
      'Initiate a Visa Downgrade promptly upon finalizing your separation date and employer clearance — before your 9(g) visa expires or before booking an international flight — so your transition to 9(a) status and any subsequent ECC-A proceed smoothly.',
    relatedPath: '/services/visa-downgrade',
    relatedLabel: 'Read Visa Downgrade Guide',
  },
];
