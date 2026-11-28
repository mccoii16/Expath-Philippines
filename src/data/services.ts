import { BRAND_IMAGES } from './brand';
import { SERVICE_IMAGES } from './serviceImages';

export type ServiceCategoryKey =
  | 'residency'
  | 'employment-tourist'
  | 'immigration-assistance';

export type HeroVariant =
  | 'cinematic-bottom'
  | 'editorial-split'
  | 'architectural-dark';

export interface ServiceQuickFact {
  label: string;
  value: string;
}

export interface ServiceOption {
  name: string;
  eligibility: string;
  details: string;
}

export interface ServiceStep {
  number: string;
  title: string;
  description: string;
}

export interface ServiceFAQ {
  question: string;
  answer: string;
}

export interface VisaService {
  slug: string;
  path: string;
  code: string;
  shortTitle: string;
  title: string;
  category: ServiceCategoryKey;
  categoryLabel: string;
  navSubtitle: string;
  pathwayPrompt?: string;
  heroVariant: HeroVariant;
  heroLocation: string;
  heroImage: string;
  heroImageAlt: string;
  heroImageWidth: number;
  heroImageHeight: number;
  heroObjectPosition: string;
  heroPortraitPosition: string;
  secondaryImage: string;
  secondaryImageAlt: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  quickFacts: ServiceQuickFact[];
  overviewHeading: string;
  overviewParagraphs: string[];
  optionsEyebrow?: string;
  optionsTocLabel?: string;
  subOptionsHeading?: string;
  subOptions?: ServiceOption[];
  eligibilityEyebrow?: string;
  eligibilityTocLabel?: string;
  eligibilityHeading: string;
  eligibilityPoints: string[];
  benefitsEyebrow?: string;
  benefitsTocLabel?: string;
  benefitsHeading: string;
  benefitsPoints: string[];
  documentsTocLabel?: string;
  documentsHeading: string;
  documentsIntro: string;
  documentGroups: {
    groupTitle: string;
    items: string[];
  }[];
  processEyebrow?: string;
  processTocLabel?: string;
  processHeading: string;
  processSteps: ServiceStep[];
  feesTocLabel?: string;
  feesHeading: string;
  feesPoints: string[];
  governmentNotice: string;
  faqs: ServiceFAQ[];
  relatedSlugs: string[];
}

export const SERVICE_CATEGORIES: {
  key: ServiceCategoryKey;
  label: string;
  description: string;
}[] = [
  {
    key: 'residency',
    label: 'Residency & Long-Term Stay',
    description:
      'Permanent and indefinite residency pathways for retirees and foreign spouses building a life in the Philippines.',
  },
  {
    key: 'employment-tourist',
    label: 'Employment & Tourist Visas',
    description:
      'Authorized corporate employment visas and seamless tourist stay extensions across the archipelago.',
  },
  {
    key: 'immigration-assistance',
    label: 'Immigration Assistance',
    description:
      'Discreet, structured Bureau of Immigration representation for status transitions, appeals, and departure clearances.',
  },
];

export const VISA_SERVICES: VisaService[] = [
  {
    slug: 'srrv-retirement-visa',
    path: '/services/srrv-retirement-visa',
    code: 'SRRV',
    shortTitle: 'SRRV Retirement Visa',
    title: "Special Resident Retiree's Visa (SRRV)",
    category: 'residency',
    categoryLabel: 'Residency & Long-Term Stay',
    navSubtitle: 'Indefinite residency for qualified foreign retirees & former Filipinos',
    pathwayPrompt: 'I want to retire in the Philippines',
    heroVariant: 'cinematic-bottom',
    heroLocation: 'Philippine Retirement Authority · PRA Accredited Marketer',
    heroImage: SERVICE_IMAGES['srrv-retirement-visa'].src,
    heroImageAlt: SERVICE_IMAGES['srrv-retirement-visa'].alt,
    heroImageWidth: SERVICE_IMAGES['srrv-retirement-visa'].width,
    heroImageHeight: SERVICE_IMAGES['srrv-retirement-visa'].height,
    heroObjectPosition: SERVICE_IMAGES['srrv-retirement-visa'].objectPosition,
    heroPortraitPosition: SERVICE_IMAGES['srrv-retirement-visa'].portraitPosition,
    secondaryImage: BRAND_IMAGES.heroCoast,
    secondaryImageAlt: 'Sunlit tropical infinity terrace overlooking lush hills and Visayan coastline',
    summary:
      'An indefinite-stay, multiple-entry resident visa administered by the Philippine Retirement Authority (PRA) for eligible foreign nationals and former Filipino citizens seeking long-term life in the Philippines.',
    seoTitle: 'SRRV Retirement Visa Philippines — PRA Accredited Marketer | Expath',
    seoDescription:
      'Apply for the Philippine Special Resident Retiree’s Visa (SRRV) with Expath Philippines, an official PRA Accredited Marketer in Cebu with zero agency fees.',
    keywords: [
      'SRRV retirement visa Philippines',
      'Philippine Retirement Authority accredited marketer',
      'SRRV Classic',
      'SRRV Courtesy',
      'retire in Cebu Philippines',
    ],
    quickFacts: [
      { label: 'Issuing Agency', value: 'Philippine Retirement Authority (PRA) & BI' },
      { label: 'Stay Privilege', value: 'Indefinite stay with multiple-entry privileges' },
      { label: 'Minimum Age', value: '40 years old (under Expanded SRRV guidelines)' },
      { label: 'Expath Agency Fee', value: '$0 Agency Fees (Free SRRV application service)' },
    ],
    overviewHeading: 'Indefinite residency designed for long-term living',
    overviewParagraphs: [
      "The Special Resident Retiree's Visa (SRRV) is a special non-immigrant visa granted by the Bureau of Immigration upon endorsement by the Philippine Retirement Authority (PRA). It permits qualified foreign nationals and former Filipino citizens to reside indefinitely in the Philippines without repeatedly renewing temporary visitor visas.",
      'Under the modernized Expanded SRRV framework, PRA lowered the qualifying age to 40 years old and consolidated options primarily around SRRV Classic and SRRV Courtesy / Expanded Courtesy tracks. Earlier categories such as SRRV Smile and Human Touch have been phased out for new enrollments.',
      'As an official PRA Accredited Marketer based in Cebu City, Expath Philippines guides you through inward deposit remittance, apostilled clearances, interim tourist visa extensions, and PRA/BI office appearances without charging an agency markup on SRRV filing.',
    ],
    subOptionsHeading: 'Current SRRV program tracks',
    subOptions: [
      {
        name: 'SRRV Classic (Ages 50 & Above)',
        eligibility: 'Pensioners ($800/month single or $1,000/month couple) or non-pensioners aged 50+',
        details:
          'Requires a PRA-designated visa deposit of USD 15,000 with qualifying lifetime pension, or USD 30,000 without pension. Eligible deposits may be considered for conversion into approved Philippine investments such as condominium units, subject to PRA rules.',
      },
      {
        name: 'SRRV Classic (Ages 40 to 49)',
        eligibility: 'Qualified applicants aged 40–49 under the Expanded SRRV framework',
        details:
          'Requires a visa deposit of USD 25,000 with qualifying pension, or USD 50,000 without pension. Covers the principal applicant and up to two eligible dependents.',
      },
      {
        name: 'SRRV Courtesy & Expanded Courtesy',
        eligibility:
          'Former Filipino citizens (40+), retired foreign diplomats, retired officers of recognized international organizations (e.g., UN, ADB), and qualified retired military personnel from countries with bilateral defense agreements',
        details:
          'Features a reduced visa deposit of USD 1,500 covering the principal applicant and up to two dependents. Certain 40–49 military/special courtesy sub-tracks may require documented monthly pension benefits of at least USD 1,000.',
      },
    ],
    eligibilityHeading: 'Who may qualify for the SRRV',
    eligibilityPoints: [
      'Foreign nationals (from countries with diplomatic ties to the Philippines, excluding restricted jurisdictions designated by the DFA/BI) and former Filipino citizens who meet the minimum age threshold of 40 years old.',
      'Applicants who have no derogatory criminal record in their home country or country of recent residence, supported by an apostilled/authenticated police clearance and Philippine NBI clearance where applicable.',
      'Individuals in good general health able to obtain the required PRA medical clearance certificate.',
      'Applicants able to remit the qualifying USD time deposit into a PRA-accredited Philippine depository bank from abroad (or via PRA-compliant local transfer rules for eligible funds).',
      'Eligible dependents — legally married spouse and unmarried children under 21 years old — may be included. The base deposit covers the principal plus up to two dependents; each additional dependent typically requires an added USD 15,000 deposit.',
    ],
    benefitsHeading: 'Key residency privileges',
    benefitsPoints: [
      'Indefinite right to reside in the Philippines with unrestricted multiple-entry privileges.',
      'Exemption from securing an Emigration Clearance Certificate (ECC) when departing temporarily, as well as exemption from the Bureau of Immigration Annual Report and ACR I-Card requirements (replaced by the PRA SRRV ID).',
      'One-time customs duty and tax exemption on imported household goods and personal effects up to USD 7,000 within prescribed periods upon enrollment.',
      'Exemption from Philippine travel tax provided the retiree has stayed in the Philippines for less than one year since last entry.',
      'Access to PRA retiree assistance, ability to open Philippine bank accounts, and eligibility to apply for an Alien Employment Permit (AEP) if intending to work locally.',
    ],
    documentsHeading: 'Document requirements checklist',
    documentsIntro:
      'Foreign public documents (police clearances, marriage certificates, birth certificates) generally require Apostille certification from the issuing country or Philippine Embassy authentication if the country is not party to the Apostille Convention.',
    documentGroups: [
      {
        groupTitle: 'Principal Applicant Documents',
        items: [
          'Original valid passport with valid Philippine entry visa/authorized stay',
          'Duly accomplished PRA SRRV application form',
          'Apostilled / authenticated national police clearance from country of origin (valid within 6 months) and NBI Clearance if residing in the Philippines for more than 30 days',
          'Medical Examination Clearance Certificate (PRA standard form, completed by a licensed physician in the Philippines or apostilled abroad)',
          'Bank certification of inward remittance confirming the required PRA USD time deposit',
          'Proof of qualifying lifetime pension (for pensioner Classic or applicable Courtesy tiers), apostilled/authenticated',
          'Passport-size photographs meeting PRA specifications',
        ],
      },
      {
        groupTitle: 'Dependent & Former Filipino Documents (If Applicable)',
        items: [
          'Apostilled Marriage Certificate (or PSA Marriage Certificate if married in the Philippines) for accompanying spouse',
          'Apostilled Birth Certificate(s) for unmarried dependent children under 21 years old',
          'Proof of former Philippine citizenship (e.g., old Philippine passport or PSA Birth Certificate) for SRRV Courtesy applicants',
          'Official military/diplomatic retirement order and pension certification for Expanded Courtesy applicants',
        ],
      },
    ],
    processHeading: 'How the SRRV application unfolds',
    processSteps: [
      {
        number: '01',
        title: 'Eligibility assessment & deposit planning',
        description:
          'We verify your qualifying SRRV tier, age bracket, pension eligibility, and dependent count, and outline the exact documents to apostille before or after arrival.',
      },
      {
        number: '02',
        title: 'Inward remittance to a PRA-accredited bank',
        description:
          'Coordinate opening a PRA-designated bank account and remitting your required USD visa deposit from abroad to generate the official Bank Certificate.',
      },
      {
        number: '03',
        title: 'Medical & local clearance completion',
        description:
          'Complete the PRA medical examination and NBI clearance (if required) while our team keeps your interim 9A tourist visa extensions fully current.',
      },
      {
        number: '04',
        title: 'PRA submission & Bureau of Immigration endorsement',
        description:
          'Submit the complete dossier to the PRA office (such as PRA Cebu), settle official PRA processing fees, and await PRA endorsement to the Bureau of Immigration.',
      },
      {
        number: '05',
        title: 'Oath-taking, visa stamping & SRRV ID release',
        description:
          'Upon BI approval, your passport is stamped with the SRRV and PRA issues your official SRRV ID card.',
      },
    ],
    feesHeading: 'Government fees & processing considerations',
    feesPoints: [
      'PRA charges a one-time non-refundable application fee for the principal applicant (historically USD 1,400) and a fee per accompanying dependent (historically USD 300 each), plus an annual PRA ID renewal fee (e.g., USD 360 covering principal and up to 2 dependents, or reduced rates for certain Courtesy categories).',
      'As an official PRA Accredited Marketer, Expath Philippines does not charge clients a separate agency fee for SRRV application handling; clients pay official government fees, bank charges, medical/clearance fees, and any optional interim tourist extensions directly as applicable.',
      'Processing duration varies depending on document apostille readiness, bank remittance verification, and PRA/BI queue volumes — typically spanning several weeks to a couple of months after complete filing.',
    ],
    governmentNotice:
      'SRRV deposit tiers, age criteria, PRA fees, and approval timelines are established exclusively by the Philippine Retirement Authority and Bureau of Immigration and may change via official circulars. Expath verifies current PRA schedules at the time of consultation.',
    faqs: [
      {
        question: 'Can I apply for the SRRV while already in the Philippines on a tourist visa?',
        answer:
          'Yes. Most applicants enter the Philippines as temporary visitors, complete their medical exam and bank account coordination locally, and maintain valid 9A tourist extensions while their SRRV application is processed.',
      },
      {
        question: 'Does Expath charge an agency fee for SRRV processing?',
        answer:
          'No. As an official PRA Accredited Marketer, Expath Philippines assists with the SRRV application process without charging an agency processing fee. Official PRA application fees, required bank deposits, medical fees, and separate BI transactions such as interim tourist extensions remain the responsibility of the applicant.',
      },
      {
        question: 'Can I retrieve my SRRV visa deposit if I eventually leave the program?',
        answer:
          'Yes. The PRA visa deposit remains in your name and is refundable upon formal cancellation of your SRRV and compliance with PRA exit/cancellation procedures.',
      },
      {
        question: 'Can SRRV holders work or start a business in the Philippines?',
        answer:
          'SRRV holders may seek local employment after securing an Alien Employment Permit (AEP) from DOLE, or invest in Philippine businesses subject to constitutional foreign ownership rules.',
      },
    ],
    relatedSlugs: ['13a-marriage-visa', '9a-tourist-visa-extension', 'ecc'],
  },
  {
    slug: '13a-marriage-visa',
    path: '/services/13a-marriage-visa',
    code: '13A',
    shortTitle: '13A Marriage Visa',
    title: '13(a) Non-Quota Immigrant Visa by Marriage',
    category: 'residency',
    categoryLabel: 'Residency & Long-Term Stay',
    navSubtitle: 'Permanent Philippine residency for foreign nationals married to Filipino citizens',
    pathwayPrompt: 'I am married to a Filipino citizen',
    heroVariant: 'cinematic-bottom',
    heroLocation: 'Bureau of Immigration · Non-Quota Immigrant Residency',
    heroImage: SERVICE_IMAGES['13a-marriage-visa'].src,
    heroImageAlt: SERVICE_IMAGES['13a-marriage-visa'].alt,
    heroImageWidth: SERVICE_IMAGES['13a-marriage-visa'].width,
    heroImageHeight: SERVICE_IMAGES['13a-marriage-visa'].height,
    heroObjectPosition: SERVICE_IMAGES['13a-marriage-visa'].objectPosition,
    heroPortraitPosition: SERVICE_IMAGES['13a-marriage-visa'].portraitPosition,
    secondaryImage: BRAND_IMAGES.editorialArch,
    secondaryImageAlt: 'Warm sunlit travertine courtyard in Cebu City',
    summary:
      'A pathway to permanent residency in the Philippines for eligible foreign nationals legally married to a Philippine citizen, progressing from a one-year probationary period to permanent resident status.',
    seoTitle: '13A Marriage Visa Philippines — Spousal Residency Assistance | Expath',
    seoDescription:
      'Navigate the Philippine 13A Marriage Visa from probationary status to permanent residency with Expath Philippines in Cebu. Requirements, reciprocity, and BI filing support.',
    keywords: [
      '13A marriage visa Philippines',
      'Philippine spousal visa',
      '13A probationary to permanent conversion',
      'Bureau of Immigration 13A Cebu',
    ],
    quickFacts: [
      { label: 'Issuing Agency', value: 'Bureau of Immigration (BI)' },
      { label: 'Initial Stage', value: '1-year Probationary 13(a) Immigrant Visa' },
      { label: 'Permanent Stage', value: 'Permanent Residency upon amendment after Year 1' },
      { label: 'Work Privilege', value: 'Permitted to work without requiring a DOLE AEP' },
    ],
    overviewHeading: 'Building a permanent home together in the Philippines',
    overviewParagraphs: [
      'Under Section 13(a) of the Philippine Immigration Act, a foreign national who has contracted a valid marriage recognized under Philippine law to a Filipino citizen may apply for a Non-Quota Immigrant Visa. It is one of the most comprehensive residency statuses available in the country.',
      'Unlike temporary visas, the 13A does not require a retirement time deposit or corporate employer sponsorship. When applied for inside the Philippines through the Bureau of Immigration, it is first issued on a one-year probationary basis. Before the probationary year expires, the couple files for conversion (amendment) to Permanent Resident status.',
      'Expath coordinates your civil registry checks, BI clearances, joint petition letters, interim tourist extensions, and personal hearing appearances so you and your spouse can navigate Bureau of Immigration requirements smoothly.',
    ],
    optionsEyebrow: 'Residency Stages',
    optionsTocLabel: 'Residency Stages',
    subOptionsHeading: 'Two-stage residency progression',
    subOptions: [
      {
        name: 'Stage 1 — Probationary 13(a) Visa (1 Year)',
        eligibility: 'Foreign spouse of a Filipino citizen applying in the Philippines',
        details:
          'Valid for one (1) year upon approval and issuance of the Probationary ACR I-Card. Allows legal residence, study, and employment while confirming the bona fide continuity of the marriage.',
      },
      {
        name: 'Stage 2 — Permanent 13(a) Immigrant Visa',
        eligibility: 'Holders of a valid Probationary 13(a) nearing the end of the first year',
        details:
          'Filed prior to the expiration of the probationary period (commonly 2–3 months ahead). Once approved, confers indefinite permanent residency with periodic ACR I-Card renewal (every 5 years) and Annual Report compliance.',
      },
    ],
    eligibilityHeading: 'Eligibility & nationality reciprocity',
    eligibilityPoints: [
      'The applicant must be legally married to a natural-born or naturalized Filipino citizen, with the marriage validly registered with the Philippine Statistics Authority (PSA) or reported to a Philippine Embassy/Consulate if solemnized abroad.',
      'Reciprocity requirement: The foreign spouse must be a citizen of a country that grants reciprocal permanent residence or immigration privileges to Filipino citizens (most Western, Commonwealth, and major Asian jurisdictions qualify; Expath verifies nationality eligibility during assessment).',
      'The applicant must have no derogatory record with the Bureau of Immigration or NBI, and must demonstrate sufficient financial capacity so as not to become a public charge.',
      'The foreign spouse must maintain a valid authorized stay (such as a current 9A tourist visa) throughout the BI evaluation period.',
      'Unmarried children under 21 years old accompanying or joining the parent may be evaluated for derivative 13(a) eligibility depending on civil documentation.',
    ],
    benefitsEyebrow: 'Residency Advantages',
    benefitsTocLabel: 'Residency Advantages',
    benefitsHeading: 'Residency & employment advantages',
    benefitsPoints: [
      'Long-term permanent residency in the Philippines without a mandatory USD retirement deposit.',
      'Exemption from securing an Alien Employment Permit (AEP) from DOLE when working for a Philippine company (subject to any professional licensure or nationalized industry rules).',
      'Right to study in Philippine universities, open local bank accounts, lease property long-term, and apply for a Philippine driver’s license.',
      'Eligibility for multiple entry and exit using a valid passport, ACR I-Card, and Re-entry Permit / Emigration Clearance Certificate (ECC-B) paid upon departure.',
    ],
    documentsHeading: 'Document requirements checklist',
    documentsIntro:
      'Both the Filipino petitioning spouse and the foreign applicant provide verified civil and identity documents. Foreign marriage certificates must be duly registered via Report of Marriage (ROM) through PSA.',
    documentGroups: [
      {
        groupTitle: 'Joint & Filipino Spouse Documents',
        items: [
          'Joint Letter Request addressed to the BI Commissioner signed by both spouses',
          'Duly accomplished Consolidated General Application Form (CGAF) for Immigrant Visa',
          'PSA-issued Marriage Certificate (or PSA-authenticated Report of Marriage if married abroad)',
          'PSA-issued Birth Certificate of the Filipino spouse and copy of valid Philippine government ID or passport',
          'Proof of financial capacity / joint support (e.g., bank statements, employment or pension records)',
        ],
      },
      {
        groupTitle: 'Foreign Applicant Documents',
        items: [
          'Original valid passport with bio-page, latest arrival stamp, and updated authorized stay (9A extensions)',
          'NBI Clearance (required if the applicant has stayed in the Philippines for 6 months or more) and BI Clearance Certificate (BICC)',
          'Valid ACR I-Card (if previously issued as a tourist)',
          'Notarized joint affidavit of continuous cohabitation and updated clearances when converting from Probationary to Permanent',
        ],
      },
    ],
    processHeading: 'Application & conversion sequence',
    processSteps: [
      {
        number: '01',
        title: 'Reciprocity & civil registry review',
        description:
          'Confirm nationality reciprocity and inspect your PSA Marriage Certificate or Report of Marriage to ensure exact name matching across passports and birth records.',
      },
      {
        number: '02',
        title: 'Clearances & petition assembly',
        description:
          'Obtain NBI clearance if applicable, prepare the notarized Joint Letter Request and CGAF forms, and maintain current 9A tourist extensions.',
      },
      {
        number: '03',
        title: 'BI filing, biometrics & hearing',
        description:
          'Submit the petition at the Bureau of Immigration office, complete payment of official filing fees, capture biometrics, and attend the scheduled BI interview/hearing.',
      },
      {
        number: '04',
        title: 'Board of Commissioners approval & visa implementation',
        description:
          'Once the BI Board of Commissioners approves the petition, your passport is stamped with the 1-year Probationary 13(a) visa and your ACR I-Card is released.',
      },
      {
        number: '05',
        title: 'Amendment to Permanent status & ongoing compliance',
        description:
          'Before your probationary year concludes, Expath assists with the amendment filing to Permanent 13(a) status and guides you on yearly BI Annual Reports.',
      },
    ],
    feesHeading: 'Government fees & processing considerations',
    feesPoints: [
      'Bureau of Immigration fees include application fees, legal research fees, express lane charges, BI clearance fees, and the ACR I-Card fee (assessed in USD equivalent at prevailing BI exchange rates).',
      'Processing at the Bureau of Immigration typically spans roughly 2 to 4 months from complete filing to Board of Commissioners approval and passport implementation, depending on filing office and calendar volume.',
      'Applicants must keep their underlying 9A tourist visa active until the 13(a) visa is officially implemented in the passport.',
    ],
    governmentNotice:
      'All 13(a) petitions are adjudicated by the Bureau of Immigration Board of Commissioners. Reciprocity lists, documentary rules, and BI fee schedules are subject to change without prior notice.',
    faqs: [
      {
        question: 'Can I work in the Philippines once I hold a 13A visa?',
        answer:
          'Yes. Both Probationary and Permanent 13(a) visa holders are generally exempt from obtaining a DOLE Alien Employment Permit (AEP), allowing employment in the Philippines subject to standard tax registration and regulated-profession laws.',
      },
      {
        question: 'What happens if we were married outside the Philippines?',
        answer:
          'A foreign marriage must first be officially reported to the Philippine Embassy or Consulate with jurisdiction over the place of marriage, and reflected on a PSA-authenticated Report of Marriage before filing a 13A petition in the Philippines.',
      },
      {
        question: 'Do I have to stay inside the Philippines while my 13A is processing?',
        answer:
          'Applicants are strongly advised to remain in the Philippines until biometrics, hearing, and passport implementation are completed, as departing mid-process can delay or void a pending conversion application.',
      },
      {
        question: 'What ongoing obligations apply after receiving a Permanent 13A?',
        answer:
          '13A residents must complete the Bureau of Immigration Annual Report within the first 60 days of each calendar year, renew their ACR I-Card before its 5-year expiry, and pay ECC-B/re-entry fees when traveling internationally.',
      },
    ],
    relatedSlugs: ['9a-tourist-visa-extension', 'srrv-retirement-visa', 'visa-downgrade'],
  },
  {
    slug: '9g-working-visa',
    path: '/services/9g-working-visa',
    code: '9G',
    shortTitle: '9G Working Visa',
    title: '(9G) Pre-Arranged Employment Visa',
    category: 'employment-tourist',
    categoryLabel: 'Employment & Tourist Visas',
    navSubtitle: 'Employer-sponsored commercial work authorization for foreign professionals',
    pathwayPrompt: 'I want to work in the Philippines',
    heroVariant: 'cinematic-bottom',
    heroLocation: 'Bureau of Immigration & DOLE · Corporate Employment',
    heroImage: SERVICE_IMAGES['9g-working-visa'].src,
    heroImageAlt: SERVICE_IMAGES['9g-working-visa'].alt,
    heroImageWidth: SERVICE_IMAGES['9g-working-visa'].width,
    heroImageHeight: SERVICE_IMAGES['9g-working-visa'].height,
    heroObjectPosition: SERVICE_IMAGES['9g-working-visa'].objectPosition,
    heroPortraitPosition: SERVICE_IMAGES['9g-working-visa'].portraitPosition,
    secondaryImage: BRAND_IMAGES.immigrationCare,
    secondaryImageAlt: 'Refined consultancy room for corporate immigration review',
    summary:
      'The primary commercial employment visa for foreign executives, specialists, and professionals sponsored by a Philippine-registered corporation, paired with a DOLE Alien Employment Permit (AEP).',
    seoTitle: '9G Working Visa Philippines & DOLE AEP Assistance | Expath',
    seoDescription:
      'Employer-sponsored 9G Pre-Arranged Employment Visa and DOLE Alien Employment Permit (AEP) coordination in Cebu and the Philippines with Expath.',
    keywords: [
      '9G working visa Philippines',
      'Pre-Arranged Employment Visa Philippines',
      'Alien Employment Permit DOLE',
      'Cebu work visa consultancy',
    ],
    quickFacts: [
      { label: 'Governing Agencies', value: 'DOLE (AEP) & Bureau of Immigration (9G)' },
      { label: 'Sponsorship', value: 'Tied to a specific Philippine-registered employer' },
      { label: 'Typical Validity', value: '1, 2, or 3 years (aligned with contract & AEP)' },
      { label: 'Interim Work Option', value: 'Provisional Work Permit (PWP) while 9G is pending' },
    ],
    overviewHeading: 'Structured employment authorization for professionals & employers',
    overviewParagraphs: [
      'Under Section (9G) of the Philippine Immigration Act, foreign nationals engaged in lawful commercial, technical, or managerial employment for a Philippine-registered enterprise require a Pre-Arranged Employment Visa. A (9G) visa cannot be self-sponsored; a duly registered Philippine entity must act as the petitioning employer.',
      'Before the Bureau of Immigration approves a (9G) commercial visa, the employer must secure an Alien Employment Permit (AEP) from the Department of Labor and Employment (DOLE), including mandatory labor market publication confirming that the specialized role requires foreign expertise.',
      'Expath works alongside both HR teams and incoming foreign professionals to align TIN registration, DOLE AEP publication, Provisional Work Permits (PWP) when immediate onboarding is needed, and BI (9G) visa implementation.',
    ],
    optionsEyebrow: 'Permit & Visa Distinction',
    optionsTocLabel: 'AEP & 9G Structure',
    subOptionsHeading: 'Employment authorization vs. immigration status',
    subOptions: [
      {
        name: 'DOLE Alien Employment Permit (AEP)',
        eligibility: 'Work authorization issued by the Department of Labor and Employment (DOLE)',
        details:
          'Permits a foreign national to perform a specific specialized, technical, or managerial role for a Philippine-registered employer following labor market publication. An AEP authorizes employment duties but does not by itself confer long-term immigration stay.',
      },
      {
        name: 'BI (9G) Pre-Arranged Employment Visa (and Optional PWP)',
        eligibility: 'Immigration status issued by the Bureau of Immigration tied to the sponsoring company',
        details:
          'Grants 1-, 2-, or 3-year legal stay and multiple-entry privileges matching the approved contract and AEP. Where onboarding begins while the (9G) petition is pending, the Bureau of Immigration may issue an interim Provisional Work Permit (PWP) once the AEP application is filed.',
      },
    ],
    eligibilityHeading: 'Employer & employee eligibility',
    eligibilityPoints: [
      'The petitioning company must be legally registered in the Philippines (SEC or DTI registration, valid Mayor’s/Business Permit, BIR registration, and updated corporate filings).',
      'The foreign national must hold an executed employment contract or corporate appointment letter specifying position, compensation, and tenure.',
      'DOLE labor market test: For an AEP, the employer publishes the job vacancy in a newspaper of general circulation and undergoes DOLE evaluation confirming no able, willing, and qualified local worker is immediately available for the specific role.',
      'The applicant must hold a valid passport and clean BI/derogatory record, and maintain lawful stay in the Philippines during in-country conversion.',
      'Accompanying legal spouse and unmarried children under 21 years old may be petitioned as (9G) dependents (derivative visas do not authorize dependents to work locally without separate authorization).',
    ],
    benefitsEyebrow: 'Employment Status',
    benefitsTocLabel: 'Status Advantages',
    benefitsHeading: 'Advantages of (9G) employment status',
    benefitsPoints: [
      'Full legal authorization to perform gainful employment for the sponsoring company in the Philippines.',
      'Multi-year visa validity (1, 2, or 3 years, renewable) matching the approved employment contract and AEP period.',
      'Multiple-entry travel privileges throughout the visa validity period upon payment of applicable re-entry/ECC-B fees at departure.',
      'Eligibility to petition legally married spouse and minor unmarried children as (9G) dependents so families can relocate together.',
    ],
    documentsHeading: 'Required employer & employee documentation',
    documentsIntro:
      '(9G) filings require coordinated corporate records from the Philippine petitioner alongside personal credentials from the foreign employee.',
    documentGroups: [
      {
        groupTitle: 'Sponsoring Employer Documents',
        items: [
          'Joint Letter Request addressed to the BI Commissioner from the petitioning company and applicant',
          'Certified true copies of SEC Certificate of Registration, Articles of Incorporation, and latest General Information Sheet (GIS)',
          'Current Mayor’s / Business Permit and BIR Certificate of Registration (Form 2303)',
          'Latest Audited Financial Statements (AFS) and Income Tax Return (ITR)',
          'DOLE Alien Employment Permit (AEP) and proof of labor market newspaper publication',
          'Signed Employment Contract or Secretary’s Certificate of Election/Appointment',
        ],
      },
      {
        groupTitle: 'Foreign Employee & Dependent Documents',
        items: [
          'Original valid passport with updated authorized stay and Taxpayer Identification Number (TIN)',
          'Duly accomplished Consolidated General Application Form (CGAF) for Non-Immigrant Visa',
          'BI Clearance Certificate (BICC) and passport photographs',
          'Apostilled Marriage Certificate and Birth Certificates if including spouse or minor children as dependents',
        ],
      },
    ],
    processHeading: 'End-to-end work visa workflow',
    processSteps: [
      {
        number: '01',
        title: 'Corporate document audit & TIN registration',
        description:
          'Review the employer’s SEC, BIR, and municipal permits and assist the incoming employee with Philippine Taxpayer Identification Number (TIN) registration.',
      },
      {
        number: '02',
        title: 'DOLE AEP publication & permit issuance',
        description:
          'Coordinate the mandatory labor market publication and file the Alien Employment Permit application with the regional DOLE office.',
      },
      {
        number: '03',
        title: 'Optional Provisional Work Permit (PWP)',
        description:
          'If the employee needs to commence duties while the (9G) visa is under BI review, coordinate a Provisional Work Permit (typically valid for 3 months or until 9G issuance).',
      },
      {
        number: '04',
        title: 'BI (9G) petition, biometrics & hearing',
        description:
          'File the (9G) commercial visa application with the Bureau of Immigration, complete biometrics capture, and attend the scheduled BI hearing.',
      },
      {
        number: '05',
        title: '(9G) stamping, ACR I-Card & renewals',
        description:
          'Implement the approved (9G) visa in the passport, release the (9G) ACR I-Card, and track annual reporting, renewals, or future visa downgrading if employment ends.',
      },
    ],
    feesHeading: 'Validity, changing employers & fee considerations',
    feesPoints: [
      'Official costs span separate DOLE AEP publication/permit fees, optional PWP fees, BI (9G) filing fees, legal research and express lane fees, and the (9G) ACR I-Card fee (scaled by 1-, 2-, or 3-year validity).',
      'Changing employers: A (9G) visa is strictly employer-specific. If employment ends or the employee transfers to a new Philippine company, the existing (9G) visa must be formally downgraded to 9(a) tourist status and the AEP canceled before a new employer petitions for a fresh AEP and (9G).',
      'Combined DOLE AEP and BI (9G) processing typically takes approximately 2 to 3 months from initial publication, varying by regional office queues.',
    ],
    governmentNotice:
      'Employment authorization is jointly governed by the Department of Labor and Employment (DOLE) and the Bureau of Immigration (BI). Working prior to securing a valid PWP or approved (9G) visa violates Philippine immigration law.',
    faqs: [
      {
        question: 'Can a foreign national start working while the 9G visa is still being processed?',
        answer:
          'Only after an Alien Employment Permit (AEP) application is filed and a Provisional Work Permit (PWP) is issued by the Bureau of Immigration. Working solely on a 9A tourist visa without a PWP or SWP is not permitted.',
      },
      {
        question: 'What happens if I resign or change employers while holding a 9G visa?',
        answer:
          'Because a (9G) visa is tied to a specific employer, leaving that company requires canceling the AEP and filing a Visa Downgrade with the Bureau of Immigration to revert to 9(a) status before departing or applying under a new employer.',
      },
      {
        question: 'Can my spouse and children join me on my 9G visa?',
        answer:
          'Yes. Legally married spouses and unmarried children under 21 years old may apply as (9G) dependents with properly apostilled civil registry records. Dependents may reside and study, but require separate work authorization if they seek employment.',
      },
      {
        question: 'How early should a 9G renewal be started?',
        answer:
          'Employers should initiate AEP renewal and (9G) extension preparations at least 60 to 90 days prior to expiration to avoid lapses in work authorization.',
      },
    ],
    relatedSlugs: ['visa-downgrade', 'ecc', '9a-tourist-visa-extension'],
  },
  {
    slug: '9a-tourist-visa-extension',
    path: '/services/9a-tourist-visa-extension',
    code: '9A',
    shortTitle: '9A Tourist Visa Extension',
    title: '9(a) Temporary Visitor / Tourist Visa Extension',
    category: 'employment-tourist',
    categoryLabel: 'Employment & Tourist Visas',
    navSubtitle: 'Seamless authorized stay extensions & ACR I-Card compliance for visitors',
    pathwayPrompt: 'I want to extend my visit',
    heroVariant: 'cinematic-bottom',
    heroLocation: 'Bureau of Immigration · Temporary Visitor Compliance',
    heroImage: SERVICE_IMAGES['9a-tourist-visa-extension'].src,
    heroImageAlt: SERVICE_IMAGES['9a-tourist-visa-extension'].alt,
    heroImageWidth: SERVICE_IMAGES['9a-tourist-visa-extension'].width,
    heroImageHeight: SERVICE_IMAGES['9a-tourist-visa-extension'].height,
    heroObjectPosition: SERVICE_IMAGES['9a-tourist-visa-extension'].objectPosition,
    heroPortraitPosition: SERVICE_IMAGES['9a-tourist-visa-extension'].portraitPosition,
    secondaryImage: BRAND_IMAGES.heroCoast,
    secondaryImageAlt: 'Philippine coastal horizon at golden hour',
    summary:
      'Maintain continuous, worry-free legal status in the Philippines beyond your initial visa-free or 9(a) entry period through timely Bureau of Immigration extensions and mandatory ACR I-Card processing.',
    seoTitle: '9A Tourist Visa Extension Philippines & ACR I-Card | Expath',
    seoDescription:
      'Extend your Philippine 9A tourist visa smoothly in Cebu with Expath Philippines. Clear guidance on 1-, 2-, and 6-month extensions, ACR I-Card rules, and stay limits.',
    keywords: [
      'Tourist visa extension Philippines',
      '9A visa extension Cebu',
      'Philippine ACR I-Card tourist',
      'Bureau of Immigration tourist stay limit',
    ],
    quickFacts: [
      { label: 'Issuing Agency', value: 'Bureau of Immigration (BI)' },
      { label: 'Extension Increments', value: '29-day waiver, then 1-, 2-, or 6-month intervals' },
      { label: 'ACR I-Card Trigger', value: 'Mandatory for cumulative stays exceeding 59 days' },
      { label: 'Maximum Stay Cap', value: 'Up to 36 months (visa-free) / 24 months (visa-required)' },
    ],
    overviewHeading: 'Stay longer in the Philippines without administrative stress',
    overviewParagraphs: [
      'Many foreign travelers arrive in the Philippines under a 30-day visa-free entry (Executive Order 408) or a pre-issued 9(a) Temporary Visitor Visa from a Philippine Embassy. Whether you are exploring the islands, visiting family, or waiting for a long-term SRRV or 13A visa to finalize, extending your 9(a) stay before it expires is essential.',
      'The Bureau of Immigration offers structured extension increments, beginning with a 29-day Visa Waiver for visa-free entrants (bringing the stay to 59 days), followed by 1-month, 2-month, or — at qualifying offices and under BI discretion — 6-month Long-Stay Visitor Visa Extensions (LSVVE).',
      'Expath handles extension calculations, ACR I-Card coordination, and timely Bureau of Immigration submissions in Cebu so you avoid missed deadlines, queues, and overstay penalties.',
    ],
    optionsEyebrow: 'Extension Intervals',
    optionsTocLabel: 'Extension Options',
    subOptionsHeading: 'Applicable tourist stay extension options',
    subOptions: [
      {
        name: '29-Day Visa Waiver (First Extension)',
        eligibility: 'Visa-free entrants (EO 408) extending past their initial 30-day entry stamp',
        details:
          'Extends an initial 30-day visa-free arrival by 29 days, bringing cumulative authorized stay to 59 days. Filed before the 30-day stamp expires and does not yet trigger the mandatory Tourist ACR I-Card.',
      },
      {
        name: '1-Month or 2-Month Regular Extensions',
        eligibility: 'Visa-free nationals beyond 59 days and 9(a) embassy-visa entrants',
        details:
          'Standard Bureau of Immigration extension increments for ongoing temporary stays. Crossing 59 cumulative days triggers mandatory issuance of the microchip-enabled Tourist ACR I-Card (valid for one year).',
      },
      {
        name: '6-Month Long-Stay Visitor Visa Extension (LSVVE)',
        eligibility: 'Qualifying visitors at participating Bureau of Immigration offices',
        details:
          'Longer extension window available to eligible nationalities with clean BI compliance and ACR I-Card standing. Availability, eligibility, and approval remain subject to current BI district office guidelines and discretion.',
      },
    ],
    eligibilityEyebrow: 'Stay Rules & Caps',
    eligibilityTocLabel: 'Stay Rules & Limits',
    eligibilityHeading: 'Nationality rules & maximum stay limits',
    eligibilityPoints: [
      'Visa-free nationals (EO 408 countries): Receive an initial 30-day entry stamp (some nationalities receive 14 or 59 days under bilateral rules) and may extend cumulatively up to a general maximum of 36 months, subject to BI Commissioner approval for extended thresholds.',
      'Visa-required nationals: Must enter with a 9(a) visa issued by a Philippine Embassy/Consulate and may generally extend up to a cumulative maximum of 24 months.',
      'Holders of passports valid for at least 6 months beyond the intended stay and carrying no derogatory Bureau of Immigration record.',
      'Applicants who have stayed past their authorized date must resolve overstay fines — and where required, file a Motion for Reconsideration — before receiving further extensions or departing.',
    ],
    benefitsEyebrow: 'Compliance & Planning',
    benefitsTocLabel: 'Compliance Benefits',
    benefitsHeading: 'Why proactive extension management matters',
    benefitsPoints: [
      'Keeps your immigration record completely clean for future SRRV, 13A, or 9G conversions.',
      'Prevents compounding monthly overstay fines, administrative surcharges, and airport departure delays.',
      'Ensures your mandatory Tourist ACR I-Card (required once staying beyond 59 days) is issued and renewed on schedule.',
      'Provides dependable bridge coverage while long-term residency or employment visas are undergoing evaluation.',
    ],
    documentsHeading: 'Required documentation',
    documentsIntro:
      'Routine tourist visa extensions require straightforward identity and stay records, though additional clearances apply once cumulative stay crosses 6 months or approaches statutory caps.',
    documentGroups: [
      {
        groupTitle: 'Standard Extension Documents',
        items: [
          'Original valid passport with at least 6 months remaining validity',
          'Photocopy of passport bio-page, latest arrival stamp, and most recent visa extension receipt',
          'Duly accomplished BI Tourist Visa Extension application form (TVS-CGAF)',
          'Existing Tourist ACR I-Card (for extensions past the first 59 days)',
        ],
      },
      {
        groupTitle: 'Additional Conditions (Where Applicable)',
        items: [
          'BI Clearance Certificate (BICC) verification conducted during filing',
          'Written explanation or BI Commissioner approval request when approaching or renewing long-duration stay milestones (e.g., beyond 16 or 24 months)',
          'Overstay assessment and Motion for Reconsideration documentation if the authorized stay has already lapsed',
        ],
      },
    ],
    processTocLabel: 'Extension Process',
    processHeading: 'How tourist extensions are processed',
    processSteps: [
      {
        number: '01',
        title: 'Stay & passport check',
        description:
          'We review your arrival stamp, prior BI official receipts, nationality category, and ACR I-Card validity to confirm the optimal extension window (1, 2, or 6 months).',
      },
      {
        number: '02',
        title: 'Form preparation & fee breakdown',
        description:
          'Prepare your BI application forms and provide a clear summary of official Bureau of Immigration fees, express lane charges, and ACR I-Card costs if crossing 59 days.',
      },
      {
        number: '03',
        title: 'Bureau of Immigration filing',
        description:
          'Submit your passport and paperwork at the BI office prior to your expiration date (ideally 5 to 10 working days in advance).',
      },
      {
        number: '04',
        title: 'Release of passport, official receipt & ACR I-Card',
        description:
          'Receive your passport with updated BI extension receipt and track ACR I-Card issuance (valid for 1 year for tourists) plus future ECC-A planning if staying 6 months or longer.',
      },
    ],
    feesTocLabel: 'ACR I-Card & Fees',
    feesHeading: 'ACR I-Card, fees & departure planning',
    feesPoints: [
      'Crossing 59 days: Any tourist extending beyond 59 cumulative days must pay for and obtain a microchip-enabled Tourist ACR I-Card (valid for one year; separate USD-denominated BI fee converted to PHP).',
      'Fees vary based on nationality (visa-free vs. visa-required), extension duration (1, 2, or 6 months), first-time vs. subsequent extension, and whether an ACR I-Card or Express Lane fee applies.',
      'Stays of 6 months or longer: Remember that foreign tourists who have remained in the Philippines continuously for 6 months or more must secure an Emigration Clearance Certificate (ECC-A) before departing the country.',
    ],
    governmentNotice:
      'Extension intervals (including availability of 6-month LSVVE approvals), stay caps, and fee schedules are determined solely by the Bureau of Immigration and may differ across BI district offices.',
    faqs: [
      {
        question: 'How many days before my visa expires should I apply for an extension?',
        answer:
          'We recommend starting your extension at least 7 to 10 business days before your authorized stay expires to allow for BI office processing, weekends, and Philippine public holidays.',
      },
      {
        question: 'Do I need an ACR I-Card as a tourist?',
        answer:
          'Yes, once your continuous stay in the Philippines exceeds 59 days. The Tourist ACR I-Card is processed alongside your second extension and remains valid for one year.',
      },
      {
        question: 'Can I work remotely or locally on a 9A tourist visa?',
        answer:
          'A 9(a) Temporary Visitor Visa does not authorize local employment with a Philippine entity. Taking up local work requires a proper work visa (such as 9G with DOLE AEP) or an employment-authorized resident visa.',
      },
      {
        question: 'What happens if I accidentally overstay my tourist visa?',
        answer:
          'Overstaying triggers monthly fines, extension arrears, and administrative penalties. Extended overstays may also require a Motion for Reconsideration and an Order to Leave or clearance before regularizing status. Contact Expath promptly for case assessment.',
      },
    ],
    relatedSlugs: ['ecc', 'motion-for-reconsideration', 'srrv-retirement-visa'],
  },
  {
    slug: 'motion-for-reconsideration',
    path: '/services/motion-for-reconsideration',
    code: 'MR',
    shortTitle: 'Motion for Reconsideration',
    title: 'Motion for Reconsideration (MR)',
    category: 'immigration-assistance',
    categoryLabel: 'Immigration Assistance',
    navSubtitle: 'Formal BI petitions for status regularization, overstay cases, and adverse rulings',
    heroVariant: 'cinematic-bottom',
    heroLocation: 'Bureau of Immigration · Formal Review & Case Assessment',
    heroImage: SERVICE_IMAGES['motion-for-reconsideration'].src,
    heroImageAlt: SERVICE_IMAGES['motion-for-reconsideration'].alt,
    heroImageWidth: SERVICE_IMAGES['motion-for-reconsideration'].width,
    heroImageHeight: SERVICE_IMAGES['motion-for-reconsideration'].height,
    heroObjectPosition: SERVICE_IMAGES['motion-for-reconsideration'].objectPosition,
    heroPortraitPosition: SERVICE_IMAGES['motion-for-reconsideration'].portraitPosition,
    secondaryImage: BRAND_IMAGES.editorialArch,
    secondaryImageAlt: 'Calm architectural stone and timber corridor',
    summary:
      'A formal written submission to the Bureau of Immigration requesting review of an adverse immigration ruling, regularization of an overstay or lapsed status, or reconsideration where permitted by current BI circulars.',
    seoTitle: 'Motion for Reconsideration Immigration Philippines | Expath',
    seoDescription:
      'Discreet guidance on Philippine Bureau of Immigration Motion for Reconsideration (MR) filings for overstays, lapsed visas, and adverse actions. Consult Expath Cebu.',
    keywords: [
      'Motion for Reconsideration immigration Philippines',
      'Bureau of Immigration MR overstay',
      'Philippine visa overstay regularization',
      'BI adverse decision appeal Philippines',
    ],
    quickFacts: [
      { label: 'Adjudicating Body', value: 'Bureau of Immigration (Commissioner / Legal Division)' },
      { label: 'Core Purpose', value: 'Formal appeal or regularization request' },
      { label: 'Outcome Nature', value: 'Discretionary — approval is never automatic' },
      { label: 'First Step', value: 'Confidential case & BI record assessment' },
    ],
    overviewHeading: 'Structured administrative guidance when immigration matters become complex',
    overviewParagraphs: [
      'A Motion for Reconsideration (MR) is a formal administrative pleading filed with the Bureau of Immigration asking the agency to revisit an adverse order, evaluate humanitarian or factual circumstances surrounding an overstay, or update an irregular status upon settlement of assessed penalties.',
      'Important policy reality: Filing a Motion for Reconsideration does not automatically reverse an immigration decision or halt enforcement. Furthermore, the Bureau of Immigration has issued strict circulars limiting MRs for certain denied visa applications — meaning that in some cases, filing a corrected new application, downgrading first, or pursuing voluntary compliance is the appropriate lawful remedy.',
      'Expath approaches every MR or overstay matter with discretion and realism. We begin with a factual review of your immigration history, passport stamps, and BI records before recommending any filing.',
    ],
    eligibilityEyebrow: 'Applicable Circumstances',
    eligibilityTocLabel: 'When MR Applies',
    eligibilityHeading: 'When a Motion for Reconsideration may be appropriate',
    eligibilityPoints: [
      'Extended tourist overstays (such as stays exceeding 6 months or 12 months past authorized expiration) requiring Commissioner-level authorization to update stay and settle arrears prior to departure or visa conversion.',
      'Foreign nationals who failed to downgrade an expired work or resident visa on time and must account for the lapse before clearing BI records.',
      'Selected adverse administrative rulings where material facts, documentary errors, or excusable circumstances warrant formal reconsideration under prevailing BI rules.',
      'Cases involving prior derogatory hits, watchlist confusion, or blacklist-lifting inquiries where coordinated administrative review is necessary.',
    ],
    benefitsEyebrow: 'Case Assessment',
    benefitsTocLabel: 'Case Assessment',
    benefitsHeading: 'What a careful case assessment provides',
    benefitsPoints: [
      'Clarity on whether an MR is actually permissible under current BI circulars — or whether refiling or downgrading is the safer path.',
      'Accurate verification of BI record status, pending fines, and required documentary evidence before approaching the agency.',
      'Coherent, respectful, well-documented written submissions aligned with Bureau of Immigration procedural formatting.',
      'Realistic planning for potential outcomes, including regularizing stay, clearing penalties, or preparing for an orderly departure with an ECC.',
    ],
    documentsTocLabel: 'Supporting Documents',
    documentsHeading: 'Typical supporting documentation',
    documentsIntro:
      'Every reconsideration or regularization file is fact-specific. Documentation is tailored strictly to the nature of the lapse or BI order.',
    documentGroups: [
      {
        groupTitle: 'Core Case Records',
        items: [
          'Original valid passport (or travel document) with complete arrival and visa history',
          'Copies of all previous BI official receipts, ACR I-Cards, and any BI orders, notices, or denial letters',
          'Formal Motion for Reconsideration / Letter of Explanation addressed to the BI Commissioner detailing factual grounds',
          'BI Clearance Certificate (BICC) verification to identify any derogatory or derogatory-name hits',
        ],
      },
      {
        groupTitle: 'Supporting Evidence (Case-Dependent)',
        items: [
          'Medical certificates, hospital records, or official force majeure documentation if health or emergencies caused an overstay',
          'Confirmed outward flight itinerary (where the objective is updating stay to depart lawfully)',
          'Employment termination records, marriage certificates, or corrected supporting documents addressing prior deficiencies',
        ],
      },
    ],
    processEyebrow: 'Review Sequence',
    processTocLabel: 'Case Process',
    processHeading: 'How Expath handles sensitive BI cases',
    processSteps: [
      {
        number: '01',
        title: 'Confidential intake & timeline audit',
        description:
          'Review passport stamps, visa expiry dates, prior receipts, and any BI notices to establish the exact legal posture of your case.',
      },
      {
        number: '02',
        title: 'Procedural feasibility check',
        description:
          'Determine whether an MR, stay-update petition, visa downgrade, or fresh application aligns with current Bureau of Immigration directives.',
      },
      {
        number: '03',
        title: 'Evidence gathering & submission drafting',
        description:
          'Compile supporting proofs, affidavits, and official BI forms cleanly and accurately without omissions.',
      },
      {
        number: '04',
        title: 'Filing, assessment & follow-up',
        description:
          'Lodge the petition with the appropriate Bureau of Immigration office, monitor evaluation status, and coordinate payment of officially assessed fees or penalties.',
      },
      {
        number: '05',
        title: 'Resolution & next-step compliance',
        description:
          'Implement the BI resolution — whether updating authorized stay, securing an ECC for departure, or transitioning into a valid visa category.',
      },
    ],
    feesTocLabel: 'Fees & Outcomes',
    feesHeading: 'Filing fees, fines & possible outcomes',
    feesPoints: [
      'Depending on the case, the Bureau of Immigration assesses MR filing fees, legal research fees, express lane fees, and — for overstays — accumulated monthly extension arrears, monthly overstay fines, and ACR I-Card fees.',
      'Possible outcomes include approval of stay regularization upon full payment of penalties, issuance of an Order to Leave (OTL) requiring departure within a specified window, or denial requiring an alternative legal remedy.',
      'Evaluation timelines vary widely because Commissioner or Board of Commissioners review depends on case complexity and central office routing.',
    ],
    governmentNotice:
      'Submitting a Motion for Reconsideration does not guarantee approval or reversal of an adverse Bureau of Immigration decision. All rulings rest solely within the discretion of the Bureau of Immigration under Philippine law.',
    faqs: [
      {
        question: 'Does filing a Motion for Reconsideration guarantee my visa or overstay will be approved?',
        answer:
          'No. An MR is a formal request for administrative review. The Bureau of Immigration exercises full discretion to grant, modify, or deny a motion based on law, policy circulars, and documented facts.',
      },
      {
        question: 'Can an MR always be filed after a visa application is denied?',
        answer:
          'Not always. Under stricter BI guidelines, Motions for Reconsideration for certain denied visa conversions have been restricted or suspended, requiring applicants instead to address the underlying deficiency and submit a fresh application or downgrade first. We verify current rules during assessment.',
      },
      {
        question: 'Will I be blacklisted automatically if I overstayed my visa?',
        answer:
          'Not every overstay results in blacklisting — many routine or moderate overstays can be regularized voluntarily by settling assessed fines and securing BI clearance. Ignoring an overstay or violating an Order to Leave, however, carries serious risk of deportation or blacklisting.',
      },
      {
        question: 'How quickly should I act after receiving an adverse BI notice?',
        answer:
          'Immediately. Strict administrative filing windows apply to appeals and Orders to Leave. Contacting a consultancy right away preserves your procedural options.',
      },
    ],
    relatedSlugs: ['visa-downgrade', 'ecc', '9a-tourist-visa-extension'],
  },
  {
    slug: 'visa-downgrade',
    path: '/services/visa-downgrade',
    code: 'DOWNGRADE',
    shortTitle: 'Visa Downgrade',
    title: 'Visa Downgrading to 9(a) Temporary Visitor Status',
    category: 'immigration-assistance',
    categoryLabel: 'Immigration Assistance',
    navSubtitle: 'Properly canceling a 9G, 13A, or long-term visa when sponsorship or status changes',
    heroVariant: 'cinematic-bottom',
    heroLocation: 'Bureau of Immigration · Status Transition',
    heroImage: SERVICE_IMAGES['visa-downgrade'].src,
    heroImageAlt: SERVICE_IMAGES['visa-downgrade'].alt,
    heroImageWidth: SERVICE_IMAGES['visa-downgrade'].width,
    heroImageHeight: SERVICE_IMAGES['visa-downgrade'].height,
    heroObjectPosition: SERVICE_IMAGES['visa-downgrade'].objectPosition,
    heroPortraitPosition: SERVICE_IMAGES['visa-downgrade'].portraitPosition,
    secondaryImage: BRAND_IMAGES.eccDeparture,
    secondaryImageAlt: 'Modern timber-arched Philippine international airport terminal bathed in morning light',
    summary:
      'The mandatory Bureau of Immigration procedure to formally cancel an employment, student, or resident visa and revert to 9(a) Temporary Visitor status when changing employers, ending sponsorship, or preparing to depart.',
    seoTitle: 'Visa Downgrade Philippines (9G / 13A to 9A) | Expath',
    seoDescription:
      'Properly downgrade your Philippine 9G working visa, student visa, or resident status to a 9A visitor visa with Expath Philippines. Avoid overstays and exit clearance delays.',
    keywords: [
      'Visa downgrade Philippines',
      '9G visa downgrade to 9A',
      'cancel Philippine work visa',
      'Bureau of Immigration visa downgrading Cebu',
    ],
    quickFacts: [
      { label: 'Issuing Agency', value: 'Bureau of Immigration (BI)' },
      { label: 'Resulting Status', value: '9(a) Temporary Visitor Visa (commonly 59 days)' },
      { label: 'Common Triggers', value: 'Job resignation, termination, or visa transfer' },
      { label: 'Next Step If Leaving', value: 'Mandatory ECC-A prior to international departure' },
    ],
    overviewHeading: 'Closing one chapter cleanly so the next can begin',
    overviewParagraphs: [
      'When the legal basis for a Philippine long-term or non-immigrant visa ends — such as resigning from a sponsoring employer on a (9G) work visa, graduating or withdrawing from a 9(f) student visa, or dissolving a marriage tied to a 13(a) visa — the visa does not simply disappear cleanly on its own.',
      'A Visa Downgrade formally cancels the existing visa and reverts the foreign national to a 9(a) Temporary Visitor Visa, typically granting a 59-day window from the date of approval (or last valid status) to wind down personal affairs, apply for a new visa category, or depart the Philippines lawfully.',
      'Skipping a required visa downgrade — or attempting to fly out on an expired or employer-terminated (9G) visa — can result in blocked boarding at airport immigration, fines, or complications for future re-entry. Expath manages the downgrade, AEP cancellation coordination, and subsequent ECC-A filing in sequence.',
    ],
    optionsEyebrow: 'Status Transitions',
    optionsTocLabel: 'Status Transitions',
    subOptionsHeading: 'Common visa downgrade transitions & next steps',
    subOptions: [
      {
        name: '(9G) Working Visa → 9(a) Temporary Visitor Status',
        eligibility: 'Resignation, termination, end of contract, or transferring to a new Philippine employer',
        details:
          'Requires a co-signed employer cancellation letter or separation proof alongside DOLE AEP cancellation. Upon BI Downgrading Order implementation, next steps typically include securing an ECC-A prior to departure or applying under a new sponsoring employer.',
      },
      {
        name: '13(a) Marriage Visa → 9(a) Temporary Visitor Status',
        eligibility: 'Dissolution of marriage, annulment, or permanent departure from the Philippines',
        details:
          'Requires formal BI downgrading/cancellation approval, ACR I-Card surrender or update, and case-specific civil documentation. Next steps depend on whether the foreign national intends to depart with an ECC-A or qualify for an independent visa category.',
      },
      {
        name: '9(f) Student or Other Long-Term Visas → 9(a) Temporary Visitor Status',
        eligibility: 'Graduation, school withdrawal, or transitioning to employment or retirement residency',
        details:
          'Supported by official school release or sponsoring institution clearance. Eligibility to revert directly to 9(a) and the resulting stay window depend on current BI rules and whether the prior visa expired before filing.',
      },
    ],
    eligibilityEyebrow: 'Qualifying Triggers',
    eligibilityTocLabel: 'When Required',
    eligibilityHeading: 'When a visa downgrade is required',
    eligibilityPoints: [
      'Resignation, termination, end of contract, or company closure affecting a (9G) Pre-Arranged Employment Visa holder (accompanied by cancellation of the DOLE Alien Employment Permit).',
      'Transferring from one Philippine sponsoring employer to a new employer — the prior (9G) must be downgraded before the new employer’s (9G) can be implemented.',
      'Switching from a work, student (9f), or special visa into another category such as a 13(a) Marriage Visa or SRRV.',
      'Dissolution of marriage (annulment, legal separation, or passing of the Filipino spouse) affecting an active 13(a) visa.',
      'Expired visas: If a (9G) or other visa has already expired without timely downgrading, additional overstay assessments or reconsideration steps may be required alongside the downgrade.',
    ],
    benefitsEyebrow: 'Compliance Protection',
    benefitsTocLabel: 'Record Protection',
    benefitsHeading: 'Why timely downgrading protects your record',
    benefitsPoints: [
      'Maintains a clean Bureau of Immigration compliance record for future Philippine visa applications or visits.',
      'Grants a lawful temporary 9(a) bridge period (commonly 59 days) to transition employers, enroll in another visa, or wrap up local matters.',
      'Unlocks eligibility to secure an Emigration Clearance Certificate (ECC-A) required for smooth airport departure.',
      'Protects both the departing foreign national and the former sponsoring Philippine company from compliance liabilities.',
    ],
    documentsHeading: 'Required documentation',
    documentsIntro:
      'Documentary requirements depend on the visa category being downgraded, particularly whether a corporate employer is co-signing the cancellation.',
    documentGroups: [
      {
        groupTitle: 'Core Downgrade Requirements',
        items: [
          'Original valid passport and existing ACR I-Card (to be surrendered/updated per BI rules)',
          'Duly accomplished Bureau of Immigration application form (CGAF) for Downgrading',
          'Joint Letter Request addressed to the BI Commissioner signed by the applicant and petitioning company (or individual petitioner where applicable)',
          'Copy of the BI Order approving the original visa (e.g., 9G or 13A Approval Order)',
          'BI Clearance Certificate (BICC)',
        ],
      },
      {
        groupTitle: 'Category-Specific Proof of Status Change',
        items: [
          'For (9G) Work Visas: Certificate of Employment / Termination Letter, Resignation Acceptance, or Employer Clearance plus DOLE AEP cancellation filing',
          'For 9(f) Student Visas: Official school release, honorable dismissal, or completion letter',
          'For Expired Visas: Motion for Reconsideration / explanation letter and settlement of any assessed overstay arrears',
        ],
      },
    ],
    processTocLabel: 'Downgrade Process',
    processHeading: 'Visa downgrading & departure sequence',
    processSteps: [
      {
        number: '01',
        title: 'Status & expiry verification',
        description:
          'Inspect your current visa stamp, ACR I-Card, BI Approval Order, and employment end date to determine whether a standard or late-filing downgrade applies.',
      },
      {
        number: '02',
        title: 'Employer clearance & AEP coordination',
        description:
          'Coordinate the signed Joint Letter Request and employment clearance with the sponsoring company and align DOLE AEP cancellation where applicable.',
      },
      {
        number: '03',
        title: 'BI filing & assessment',
        description:
          'Submit the downgrading dossier to the Bureau of Immigration, pay official BI filing and clearance fees, and monitor issuance of the Downgrading Order.',
      },
      {
        number: '04',
        title: 'Passport implementation to 9(a)',
        description:
          'Have the Downgrading Order stamped in your passport, reflecting your updated 9(a) Temporary Visitor authorized stay.',
      },
      {
        number: '05',
        title: 'ECC-A filing or new visa application',
        description:
          'If departing the Philippines, immediately schedule your personal appearance for an ECC-A. If staying, transition smoothly into your new visa filing or 9(a) extension.',
      },
    ],
    feesTocLabel: 'Timeline & ECC Link',
    feesHeading: 'Processing timeline & exit clearance link',
    feesPoints: [
      'Bureau of Immigration downgrading generally takes approximately 2 to 4 weeks from complete submission, though timelines depend on BI office workload and whether central office approval is required.',
      'Critical link to ECC-A: Virtually every foreign national who downgrades from an immigrant or non-immigrant visa to 9(a) and intends to depart the Philippines must obtain an ECC-A prior to departure — do not book non-refundable flights until the downgrade order and ECC-A timing are confirmed.',
      'Government fees include BI downgrading application fees, legal research and express lane fees, BI clearance fees, and any applicable overstay penalties if filed after expiry.',
    ],
    governmentNotice:
      'Visa downgrading timelines, ACR I-Card surrender rules, and accompanying Order to Leave or 59-day stay grants are governed strictly by the Bureau of Immigration.',
    faqs: [
      {
        question: 'Can I leave the Philippines on a cancelled or expired 9G visa without downgrading?',
        answer:
          'No. Attempting to exit on an expired or terminated (9G) visa without proper downgrading and an ECC-A can lead to off-loading by airport immigration officers and future re-entry issues.',
      },
      {
        question: 'How long can I stay after my visa is downgraded to 9A?',
        answer:
          'A standard visa downgrade typically grants 59 days of authorized 9(a) Temporary Visitor stay, counted per the BI Downgrading Order. During this window you may depart with an ECC-A, extend your 9(a) if permitted, or file for a new visa.',
      },
      {
        question: 'Do I still need an ECC after my visa downgrade is completed?',
        answer:
          'Yes. Holders of downgraded immigrant or non-immigrant visas must secure a Regular Emigration Clearance Certificate (ECC-A) before leaving the Philippines.',
      },
      {
        question: 'What if my former employer is unresponsive or closed?',
        answer:
          'Special documentation — such as sworn affidavits, SEC closure records, or proof of separation — may be required to explain the absence of a co-signed employer letter. Contact Expath for an assessment of viable BI options.',
      },
    ],
    relatedSlugs: ['ecc', '9g-working-visa', 'motion-for-reconsideration'],
  },
  {
    slug: 'ecc',
    path: '/services/ecc',
    code: 'ECC',
    shortTitle: 'ECC Exit Clearance',
    title: 'Emigration Clearance Certificate (ECC)',
    category: 'immigration-assistance',
    categoryLabel: 'Immigration Assistance',
    navSubtitle: 'Mandatory Bureau of Immigration exit clearance before departing the Philippines',
    pathwayPrompt: 'I am leaving the Philippines',
    heroVariant: 'cinematic-bottom',
    heroLocation: 'Bureau of Immigration · Departure Clearance',
    heroImage: SERVICE_IMAGES.ecc.src,
    heroImageAlt: SERVICE_IMAGES.ecc.alt,
    heroImageWidth: SERVICE_IMAGES.ecc.width,
    heroImageHeight: SERVICE_IMAGES.ecc.height,
    heroObjectPosition: SERVICE_IMAGES.ecc.objectPosition,
    heroPortraitPosition: SERVICE_IMAGES.ecc.portraitPosition,
    secondaryImage: BRAND_IMAGES.editorialArch,
    secondaryImageAlt: 'Sunlit modern architectural corridor in Cebu City',
    summary:
      'Official Bureau of Immigration clearance verifying that a departing foreign national has no pending administrative, tax, or legal obligations in the Philippines prior to boarding an international flight.',
    seoTitle: 'ECC Emigration Clearance Certificate Philippines (ECC-A & ECC-B) | Expath',
    seoDescription:
      'Complete guide and assistance for Philippine Emigration Clearance Certificates (ECC-A and ECC-B). Understand personal appearance rules, timing, and documents with Expath Cebu.',
    keywords: [
      'ECC Philippines',
      'Emigration Clearance Certificate Cebu',
      'ECC-A vs ECC-B Philippines',
      'Philippine exit clearance tourist 6 months',
    ],
    quickFacts: [
      { label: 'Issuing Agency', value: 'Bureau of Immigration (BI)' },
      { label: 'ECC-A Timing', value: 'Apply at least 72 hours (ideally 7–10 days) pre-flight' },
      { label: 'Validity Window', value: '1 month from date of issuance (single use)' },
      { label: 'Personal Appearance', value: 'Mandatory for ECC-A biometrics at BI offices' },
    ],
    overviewHeading: 'Ensure a smooth, uninterrupted departure from the Philippines',
    overviewParagraphs: [
      'An Emigration Clearance Certificate (ECC) is an official certificate issued by the Bureau of Immigration confirming that a departing foreign national is in good standing and has no unresolved immigration holds or pending legal obligations in the country.',
      'Many travelers and expats are caught off guard at airport immigration counters because they stayed past six months on a tourist visa or recently downgraded a long-term visa without securing an ECC-A beforehand. Without the required certificate, immigration officers will not clear the passenger for international departure.',
      'Expath prepares your ECC-A dossier, confirms your stay and ACR I-Card records are completely up to date, and guides your mandatory personal appearance at the Bureau of Immigration in Cebu well ahead of your departure date.',
    ],
    optionsEyebrow: 'Clearance Categories',
    optionsTocLabel: 'ECC-A vs. ECC-B',
    subOptionsHeading: 'ECC-A vs. ECC-B: Know which clearance applies',
    subOptions: [
      {
        name: 'ECC-A (Regular Emigration Clearance Certificate)',
        eligibility:
          '9(a) tourists who have stayed 6 months or more; holders of downgraded or expired immigrant/non-immigrant visas; holders of valid immigrant/non-immigrant visas leaving permanently; foreign-born children leaving the Philippines for the first time',
        details:
          'Must be applied for in advance at a Bureau of Immigration main or authorized district office — NOT at the airport. Requires personal appearance for biometrics and takes several working days. Valid for 1 month from issuance.',
      },
      {
        name: 'ECC-B (Re-Entry Exit Clearance)',
        eligibility:
          'Holders of valid, active immigrant or non-immigrant visas (such as active 13A or 9G visas) with valid ACR I-Cards who are departing temporarily and returning to the Philippines',
        details:
          'Issued alongside a Re-Entry Permit (RP) or Special Return Certificate (SRC). Typically secured at a BI office prior to travel or paid at designated international airport BI counters before immigration inspection.',
      },
    ],
    eligibilityEyebrow: 'Who Requires ECC-A',
    eligibilityTocLabel: 'Who Needs ECC-A',
    eligibilityHeading: 'Who must obtain an ECC-A prior to departure',
    eligibilityPoints: [
      'Holders of 9(a) Temporary Visitor / Tourist Visas who have remained continuously in the Philippines for six (6) months or more.',
      'Foreign nationals whose long-term immigrant or non-immigrant visas (such as 9G, 9F, or 13A) were downgraded to 9(a) or expired.',
      'Holders of valid immigrant or non-immigrant visas leaving the Philippines permanently and surrendering their residency status.',
      'Foreign nationals ordered to leave the country (Order to Leave) after resolving an immigration case.',
      'Note on SRRV holders: Active SRRV holders in good standing with a valid PRA SRRV ID are exempt from ECC requirements for temporary travel (confirm with PRA for permanent SRRV cancellation).',
    ],
    benefitsEyebrow: 'Departure Readiness',
    benefitsTocLabel: 'Departure Planning',
    benefitsHeading: 'Why early ECC planning prevents travel disruption',
    benefitsPoints: [
      'Eliminates the risk of missed flights and off-loading at Mactan-Cebu or NAIA immigration counters.',
      'Identifies any unexpected BI derogatory name hits or missing extension receipts early enough to resolve cleanly.',
      'Ensures your ECC validity window (1 month) aligns accurately with both your flight date and your authorized visa expiry date.',
      'Streamlines your mandatory personal appearance at the Bureau of Immigration office.',
    ],
    documentsHeading: 'ECC-A document checklist',
    documentsIntro:
      'Bring original documents and clean photocopies to your Bureau of Immigration appointment. Your authorized stay must remain valid through your departure date.',
    documentGroups: [
      {
        groupTitle: 'Standard ECC-A Requirements',
        items: [
          'Original valid passport with bio-page, latest arrival stamp, and updated authorized stay',
          'Photocopies of the latest Bureau of Immigration visa extension official receipts',
          'Original and photocopy of valid ACR I-Card (front and back)',
          'Duly accomplished BI ECC application form',
          'Five (5) pieces of recent 2x2 ID photographs on white background (exact count verified per local BI office)',
          'Copy of BI Downgrading Order or Order to Leave (if departing after a visa downgrade or administrative order)',
        ],
      },
    ],
    processTocLabel: 'Clearance Process',
    processHeading: 'Departure clearance timeline',
    processSteps: [
      {
        number: '01',
        title: 'Pre-departure stay audit (2–3 weeks before flight)',
        description:
          'Verify your total length of stay, visa expiration date, ACR I-Card status, and whether ECC-A or ECC-B applies to your travel.',
      },
      {
        number: '02',
        title: 'Document assembly & appointment prep',
        description:
          'Prepare BI application forms, photocopies, and compliant 2x2 photos, and confirm that no interim tourist extension is needed to cover your flight date.',
      },
      {
        number: '03',
        title: 'Personal appearance & biometrics at BI',
        description:
          'Appear in person at the Bureau of Immigration office (Expath accompanies and guides you through the counters) for biometrics capture and official fee payment.',
      },
      {
        number: '04',
        title: 'ECC release & airport presentation',
        description:
          'Collect your official ECC-A certificate and keep it inside your passport along with your BI receipts for inspection by immigration officers upon departure.',
      },
    ],
    feesTocLabel: 'Timing & Fees',
    feesHeading: 'Timing, fees & airport reminders',
    feesPoints: [
      'Apply early: Although the Bureau of Immigration sets a minimum filing rule of at least 72 hours before departure, applying 7 to 14 days prior to your flight provides a critical safety buffer for weekends, holidays, or manual verification.',
      'Personal appearance is strictly enforced by the Bureau of Immigration for ECC-A applications due to mandatory biometrics capture.',
      'Your ECC-A is valid for one (1) month from issuance and for a single departure, and does not extend an expiring visa — your authorized stay must still cover the day you depart.',
    ],
    governmentNotice:
      'Exit clearance eligibility, airport ECC-B counter availability, biometric appearance mandates, and BI fee schedules are governed exclusively by the Bureau of Immigration.',
    faqs: [
      {
        question: 'Can I get an ECC-A at the airport on the day of my flight?',
        answer:
          'No. Regular ECC-A clearances (for tourists staying 6+ months or downgraded visa holders) generally cannot be issued at the airport and must be processed in advance at a Bureau of Immigration office with personal appearance.',
      },
      {
        question: 'Can Expath file my ECC-A on my behalf without me appearing?',
        answer:
          'The Bureau of Immigration mandates personal appearance by the foreign national for ECC-A biometrics capture. Expath prepares your paperwork in advance, verifies your stay records, and accompanies you at the BI office to make the visit smooth and efficient.',
      },
      {
        question: 'How long is an ECC-A valid once issued?',
        answer:
          'An ECC-A is valid for one (1) month from its date of issuance and is valid for a single departure. However, you must still depart on or before the expiration date of your authorized visa stay.',
      },
      {
        question: 'Do 13A or 9G holders need an ECC-A for a short holiday abroad?',
        answer:
          'Holders of valid, active 13(a) or (9G) visas with valid ACR I-Cards who are leaving temporarily and returning generally require an ECC-B (Re-Entry Permit / Special Return Certificate) rather than an ECC-A.',
      },
    ],
    relatedSlugs: ['visa-downgrade', '9a-tourist-visa-extension', '9g-working-visa'],
  },
];

export function getServiceBySlug(slug: string): VisaService | undefined {
  return VISA_SERVICES.find((s) => s.slug === slug);
}

export function getServicesByCategory(category: ServiceCategoryKey): VisaService[] {
  return VISA_SERVICES.filter((s) => s.category === category);
}

export function getRelatedServices(slugs: string[]): VisaService[] {
  return slugs
    .map((slug) => getServiceBySlug(slug))
    .filter((s): s is VisaService => Boolean(s));
}
