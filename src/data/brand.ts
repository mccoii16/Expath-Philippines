export const OFFICIAL_ASSETS = {
  logo: {
    src: '/assets/branding/expath-logo.png',
    whiteSrc: '/assets/branding/expath-logo-white.png',
    width: 835,
    height: 285,
    alt: 'Expath Philippine Visa Consultancy',
  },
  accreditations: {
    pra: {
      webp: '/assets/accreditations/pra-accreditation.webp',
      png: '/assets/accreditations/pra-accreditation.png',
      width: 960,
      height: 960,
      name: 'Philippine Retirement Authority (PRA)',
      shortName: 'PRA',
      relationship: 'Official PRA Accredited Marketer',
      caption:
        'Duly accredited marketer assisting qualified retirees with SRRV applications, renewals, and cancellations with zero agency processing fee.',
      alt: 'Philippine Retirement Authority (PRA) official seal',
    },
    bi: {
      webp: '/assets/accreditations/bi-accreditation.webp',
      png: '/assets/accreditations/bi-accreditation.png',
      width: 640,
      height: 640,
      name: 'Bureau of Immigration (BI)',
      shortName: 'BI',
      relationship: 'Bureau of Immigration Consultancy Partner',
      caption:
        'Dedicated private consultancy guiding documentation, filings, and personal appearances for Bureau of Immigration visas and clearances.',
      alt: 'Republic of the Philippines Bureau of Immigration official seal',
    },
  },
  team: {
    webp: '/assets/team/expath-team.webp',
    jpeg: '/assets/team/expath-team.jpeg',
    width: 1536,
    height: 2048,
    alt: 'The Expath Philippine Visa Consultancy team at their Cebu IT Park office in Cebu City',
  },
} as const;

export const BRAND_IMAGES = {
  heroCoast: '/src/assets/images/hero_philippines_coast_1795693017088.jpg',
  editorialArch: '/src/assets/images/editorial_cebu_arch_1795693019143.jpg',
  srrv: '/src/assets/images/visa_srrv_retirement_1795693021672.jpg',
  marriage13a: '/src/assets/images/visa_13a_marriage_1795693022693.jpg',
  working9g: '/src/assets/images/visa_9g_working_1795693022623.jpg',
  tourist9a: '/src/assets/images/visa_9a_tourist_1795693024809.jpg',
  immigrationCare: '/src/assets/images/visa_immigration_care_1795693025410.jpg',
  eccDeparture: '/src/assets/images/visa_ecc_departure_1795693026210.jpg',
} as const;

export const COMPANY_INFO = {
  name: 'Expath Philippines',
  legalName: 'Expath Philippine Visa Consultancy',
  domain: 'https://www.expathph.com',
  accreditation: 'Official PRA Accredited Marketer',
  accreditationDetail:
    'Duly accredited marketer of the Philippine Retirement Authority (PRA) and dedicated consultancy partner for Bureau of Immigration (BI) transactions.',
  agencyDisclaimer:
    'Expath Philippine Visa Consultancy is an independent private consultancy, not a Philippine government agency. Visa eligibility, fees, and final approvals are determined exclusively by the Philippine Retirement Authority (PRA), Bureau of Immigration (BI), and relevant government authorities.',
  city: 'Cebu City',
  region: 'Cebu, Philippines',
  addressLine1: 'Unit 1108, 11th Floor Park Centrale',
  addressLine2: 'Cebu IT Park, Cebu City 6000',
  addressFull:
    'Unit 1108, 11th Floor Park Centrale, Cebu IT Park, Cebu City 6000, Philippines',
  phoneDisplay: '0946 341 2863',
  phoneHref: 'tel:+639463412863',
  emailPrimary: 'inquiry@expathph.com',
  emailAssessment: 'sheila@expathph.com',
  consultationBookingUrl:
    'https://cal.id/sheila-ramos/free-srrv-consultation?overlayCalendar=true',
  consultationNote:
    'In-person office visits by appointment in Cebu IT Park, Cebu City; remote consultations available worldwide.',
  hoursNote:
    'Standard Philippine business hours (Monday to Friday, GMT+8 — confirm appointment window upon inquiry).',
  additionalServices: [
    'Annual Report Filing',
    'Student Visas (9F)',
    'Apostille Coordination',
    'Bureau of Immigration Clearance Certificate (BICC)',
    'Overstaying & Blacklist Lifting Assistance',
    'Dual Citizenship Assistance',
  ],
} as const;

export interface VerifiedTestimonial {
  id: string;
  author: string;
  service: string;
  quote: string;
  rating: number;
  platform: string;
  sourceAsset: string;
}

export const VERIFIED_TESTIMONIALS: VerifiedTestimonial[] = [
  {
    id: 'robert-king-srrv-courtesy',
    author: 'Robert King',
    service: 'SRRV (Courtesy Category)',
    quote:
      "They really do wonderful work so happy I went with them instead of all the other agencies out there they're the most reasonable and down to earth agency a person could ever work with unlike so many others who wish to charge people out the behind because they're not from the Philippines so they want to triple in quadruple charge us unlike Expath they believe in fairness and honesty and that's the reason I went with them they saved me personally thousands of dollars!!!",
    rating: 5,
    platform: 'Facebook',
    sourceAsset: '/assets/testimonials/testimonial-01-robert-king.jpeg',
  },
  {
    id: 'lucinda-hope-tyler-srrv',
    author: 'Lucinda Hope-Tyler',
    service: 'SRRV (Special Resident Retiree Visa)',
    quote:
      'We recently used Expath Philippine Visa Consultancy - Sheila Ramos & team in Cebu were great, no regrets using them, can highly recommend. No charges/fees. We live in Bacolod, used a courier for documents & online and to visit once for collection.',
    rating: 5,
    platform: 'Facebook',
    sourceAsset: '/assets/testimonials/testimonial-03-lucinda-hope-tyler.jpeg',
  },
  {
    id: 'paul-dale-srrv',
    author: 'Paul Dale',
    service: 'SRRV (Special Resident Retiree Visa)',
    quote:
      'Contact Expath Philippine Visa Consultancy. They’re here on FB. No consultation fees, they are excellent in helping you Navigate through the NBI Clearance, medical, etc. their office is in Cebu.',
    rating: 5,
    platform: 'Facebook',
    sourceAsset: '/assets/testimonials/testimonial-02-paul-dale.jpeg',
  },
  {
    id: 'robert-srrv-client-feedback',
    author: 'Robert',
    service: 'SRRV (Special Resident Retiree Visa)',
    quote:
      "They do a wonderful job at getting things done and keeping their clients informed of what's going on and very very reasonable price unlike so many others company s that just after money!!!",
    rating: 5,
    platform: 'Client Feedback',
    sourceAsset: '/assets/testimonials/testimonial-04-robert.jpeg',
  },
];

export const CLIENT_PROCESS_STEPS = [
  {
    number: '01',
    title: 'Initial consultation',
    summary:
      'Share your plans, current immigration status, nationality, and timeline with our Cebu team. We listen first so every next step fits your real circumstances.',
    detail:
      'Available remotely before arrival or in person at our Cebu IT Park office by appointment.',
    image: BRAND_IMAGES.editorialArch,
    imageAlt:
      'Sunlit architectural courtyard representing the start of a Philippine consultancy consultation',
  },
  {
    number: '02',
    title: 'Eligibility & requirements review',
    summary:
      'We outline the applicable Bureau of Immigration, PRA, or DOLE criteria for your visa pathway, clarifying required clearances, apostilles, and realistic timelines.',
    detail:
      'Includes interim stay planning — such as tourist visa extensions — so your legal stay remains uninterrupted.',
    image: BRAND_IMAGES.immigrationCare,
    imageAlt:
      'Calm modern consultancy workspace where eligibility and case documentation are reviewed',
  },
  {
    number: '03',
    title: 'Document preparation',
    summary:
      'Receive a tailored document checklist and guided verification of every form, affidavit, bank certificate, or civil registry record prior to filing.',
    detail:
      'Thorough pre-submission checks help prevent avoidable government office rejections or repeat appointments.',
    image: BRAND_IMAGES.marriage13a,
    imageAlt:
      'Warm sunlit Philippine residence interior illustrating thoughtful preparation for life in the Philippines',
  },
  {
    number: '04',
    title: 'Application coordination',
    summary:
      'We coordinate filing schedules, accompany you to required personal appearances at PRA or Bureau of Immigration offices, and manage authorized submissions.',
    detail:
      'Hands-on presence during government appointments removes guesswork from unfamiliar local procedures.',
    image: BRAND_IMAGES.working9g,
    imageAlt:
      'Contemporary Philippine business district view overlooking Cebu skyline',
  },
  {
    number: '05',
    title: 'Updates & completion',
    summary:
      'Receive clear progress updates while government evaluation is underway, followed by passport stamping, ACR I-Card or SRRV ID release, and post-approval guidance.',
    detail:
      'Ongoing reminders for annual reporting, renewals, or exit clearances keep your stay compliant long-term.',
    image: BRAND_IMAGES.srrv,
    imageAlt:
      'Tranquil coastal terrace overlooking Philippine turquoise waters representing a completed relocation',
  },
] as const;

export const WHY_EXPATH_PILLARS = [
  {
    index: '01',
    title: '$0 Agency Fees for SRRV Applications',
    description:
      'As an official PRA Accredited Marketer, Expath takes care of your entire SRRV retirement visa process — applications, renewals, and cancellations — without charging any agency fees.',
  },
  {
    index: '02',
    title: 'Personal guidance at government offices',
    description:
      'Philippine immigration procedures frequently involve in-person biometrics, clearances, and agency endorsements. Our consultants prepare your paperwork and accompany you through required office visits in Cebu.',
  },
  {
    index: '03',
    title: 'Continuity while your visa processes',
    description:
      'Long-term visa approvals take time. We coordinate interim tourist visa extensions and status tracking so you remain in full compliance with Bureau of Immigration rules throughout the transition.',
  },
  {
    index: '04',
    title: 'Clear, transparent communication',
    description:
      'No jargon and no unrealistic guarantees. We distinguish clearly between official government fees, documentary prerequisites, and agency discretion so you can make informed decisions with confidence.',
  },
] as const;
