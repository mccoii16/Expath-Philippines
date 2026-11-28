export type SrrvAgeBand = 'under40' | '40-49' | '50plus';
export type SrrvPensionStatus = 'yes' | 'no' | 'unsure';
export type SrrvCourtesyProfile =
  | 'none'
  | 'former_filipino'
  | 'diplomat_io'
  | 'retired_military';
export type SrrvDependentBand = '0' | '1-2' | '3plus';

export interface SrrvPathwayInputs {
  ageBand: SrrvAgeBand;
  hasPension: SrrvPensionStatus;
  courtesyProfile: SrrvCourtesyProfile;
  dependents: SrrvDependentBand;
}

export interface SrrvPathwayRecommendation {
  status: 'matched' | 'consult_required';
  programTabId: 'classic-50' | 'classic-40' | 'courtesy' | 'compare';
  headline: string;
  depositSummary: string;
  summary: string;
  dependentNote: string;
  caveats: string[];
  disclaimer: string;
}

export const SRRV_PATHWAY_DISCLAIMER =
  'Preliminary orientation only — not an official Philippine Retirement Authority (PRA) eligibility determination. Final qualification, deposit tiers, and documentary requirements are verified with PRA during consultation.';

export function evaluateSrrvPathway(
  inputs: SrrvPathwayInputs
): SrrvPathwayRecommendation {
  const dependentNote =
    inputs.dependents === '0'
      ? 'Base visa deposit covers the principal retiree.'
      : inputs.dependents === '1-2'
      ? 'Base visa deposit covers the principal retiree plus up to two eligible dependents (legally married spouse and unmarried children under 21).'
      : 'Base deposit covers the principal plus up to two dependents; each additional eligible dependent typically requires an added USD 15,000 visa deposit.';

  if (inputs.ageBand === 'under40') {
    return {
      status: 'consult_required',
      programTabId: 'compare',
      headline: 'Current SRRV tracks begin at age 40',
      depositSummary: 'Consultation recommended',
      summary:
        'Under the Expanded SRRV framework, principal applicants must generally be at least 40 years old. If you are under 40, our Cebu consultants can review alternative long-term pathways such as the 13A Marriage Visa, 9G Working Visa, or planned 9A stays.',
      dependentNote,
      caveats: [
        'Unmarried children under 21 may qualify as dependents under a qualifying principal parent.',
        'Speak with Expath to evaluate residency alternatives suited to your age and stay goals.',
      ],
      disclaimer: SRRV_PATHWAY_DISCLAIMER,
    };
  }

  if (inputs.courtesyProfile !== 'none') {
    const isMilitary = inputs.courtesyProfile === 'retired_military';
    const needsMilitaryPensionNote = isMilitary && inputs.ageBand === '40-49';
    const profileLabel =
      inputs.courtesyProfile === 'former_filipino'
        ? 'Former Filipino citizens (40+)'
        : inputs.courtesyProfile === 'diplomat_io'
        ? 'Retired foreign diplomats and recognized international organization officers'
        : 'Retired military personnel from countries with bilateral defense agreements';

    return {
      status: needsMilitaryPensionNote && inputs.hasPension === 'no'
        ? 'consult_required'
        : 'matched',
      programTabId: 'courtesy',
      headline: 'SRRV Courtesy / Expanded Courtesy',
      depositSummary: 'USD 1,500 base visa deposit',
      summary: `${profileLabel} may qualify for the reduced USD 1,500 visa deposit track, subject to official PRA verification of citizenship, service, or retirement credentials.`,
      dependentNote,
      caveats: [
        ...(needsMilitaryPensionNote
          ? [
              'Certain 40–49 military or special courtesy sub-tracks may require documented monthly pension benefits of at least USD 1,000 — confirm exact PRA circular criteria with our team.',
            ]
          : []),
        'Requires official proof of former Philippine citizenship, diplomatic/international organization tenure, or military retirement order.',
      ],
      disclaimer: SRRV_PATHWAY_DISCLAIMER,
    };
  }

  if (inputs.hasPension === 'unsure') {
    const is50Plus = inputs.ageBand === '50plus';
    return {
      status: 'consult_required',
      programTabId: is50Plus ? 'classic-50' : 'classic-40',
      headline: is50Plus
        ? 'SRRV Classic (Ages 50 & Above) — Pension Check Needed'
        : 'SRRV Classic (Ages 40 to 49) — Pension Check Needed',
      depositSummary: is50Plus
        ? 'USD 15,000 (with pension) or USD 30,000 (without)'
        : 'USD 25,000 (with pension) or USD 50,000 (without)',
      summary:
        'Whether your retirement income meets PRA’s definition of a qualifying lifetime pension directly changes your required visa deposit. A brief document review with Expath clarifies which tier applies before you remit funds.',
      dependentNote,
      caveats: [
        'Qualifying pension guidelines for SRRV Classic typically reference USD 800/month (single) or USD 1,000/month (couple) in verifiable lifetime pension income.',
        'Do not wire deposits before confirming your pension letter format and PRA bank instructions.',
      ],
      disclaimer: SRRV_PATHWAY_DISCLAIMER,
    };
  }

  if (inputs.ageBand === '50plus') {
    const withPension = inputs.hasPension === 'yes';
    return {
      status: 'matched',
      programTabId: 'classic-50',
      headline: withPension
        ? 'SRRV Classic (50+ with Qualifying Pension)'
        : 'SRRV Classic (50+ without Pension)',
      depositSummary: withPension
        ? 'USD 15,000 base visa deposit'
        : 'USD 30,000 base visa deposit',
      summary: withPension
        ? 'Applicants aged 50 and above with a qualifying lifetime pension (USD 800/month single or USD 1,000/month couple) generally fall under the USD 15,000 SRRV Classic tier.'
        : 'Applicants aged 50 and above without a qualifying lifetime pension generally qualify under the USD 30,000 SRRV Classic tier.',
      dependentNote,
      caveats: [
        'Eligible SRRV Classic deposits may be considered for conversion into approved Philippine investments such as condominium units, subject to PRA rules.',
        'Pension documents issued abroad require Apostille certification or Philippine Embassy authentication.',
      ],
      disclaimer: SRRV_PATHWAY_DISCLAIMER,
    };
  }

  // Age 40–49 Classic
  const withPension = inputs.hasPension === 'yes';
  return {
    status: 'matched',
    programTabId: 'classic-40',
    headline: withPension
      ? 'SRRV Classic (Ages 40–49 with Pension)'
      : 'SRRV Classic (Ages 40–49 without Pension)',
    depositSummary: withPension
      ? 'USD 25,000 base visa deposit'
      : 'USD 50,000 base visa deposit',
    summary: withPension
      ? 'Under the Expanded SRRV framework, applicants aged 40 to 49 with a qualifying lifetime pension generally qualify for the USD 25,000 SRRV Classic deposit tier.'
      : 'Under the Expanded SRRV framework, applicants aged 40 to 49 without a qualifying pension generally fall under the USD 50,000 SRRV Classic deposit tier.',
    dependentNote,
    caveats: [
      'Expanded SRRV criteria for ages 40–49 are subject to active PRA implementing circulars; our Cebu team confirms current thresholds prior to deposit remittance.',
      'Previous SRRV Smile and Human Touch categories are no longer open for new enrollments.',
    ],
    disclaimer: SRRV_PATHWAY_DISCLAIMER,
  };
}

export interface ChecklistProgress {
  completed: number;
  total: number;
  percent: number;
}

export function calculateChecklistProgress(
  checkedIds: ReadonlySet<string>,
  allItemIds: readonly string[]
): ChecklistProgress {
  const total = allItemIds.length;
  if (total === 0) {
    return { completed: 0, total: 0, percent: 0 };
  }
  let completed = 0;
  for (const id of allItemIds) {
    if (checkedIds.has(id)) {
      completed += 1;
    }
  }
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
  };
}

export type SrrvFaqTopic =
  | 'all'
  | 'eligibility'
  | 'costs'
  | 'family-travel'
  | 'process-residency';

export interface SrrvEditorialFaqItem {
  id: string;
  topic: Exclude<SrrvFaqTopic, 'all'>;
  topicLabel: string;
  question: string;
  answer: string;
}

export function filterSrrvFaqs(
  items: readonly SrrvEditorialFaqItem[],
  topic: SrrvFaqTopic
): SrrvEditorialFaqItem[] {
  if (topic === 'all') {
    return [...items];
  }
  return items.filter((item) => item.topic === topic);
}
