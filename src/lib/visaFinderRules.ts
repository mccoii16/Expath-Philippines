import type { ServiceSlug } from '../data/serviceImages';
import {
  VISA_FINDER_QUESTIONS,
  VISA_FINDER_VERSION,
  getPurposeOption,
  type VisaFinderAnswers,
  type VisaFinderPurposeId,
  type VisaFinderQuestionConfig,
  type VisaFinderQuestionId,
} from './visaFinderQuestions';
import {
  VISA_FINDER_SERVICES,
  type VisaFinderServiceConfig,
} from './visaFinderServiceConfig';

export const VISA_FINDER_DISCLAIMER =
  'This Visa Finder provides preliminary information based on your responses. It does not constitute an official determination of eligibility or guarantee visa approval. Immigration requirements and decisions are subject to the relevant Philippine government authorities.';

export interface VisaFinderAnsweredItem {
  questionId: string;
  questionLabel: string;
  answerValue: string;
  answerLabel: string;
}

export interface VisaFinderAlternativeService {
  service: VisaFinderServiceConfig;
  reason: string;
}

export interface VisaFinderUrgentNotice {
  title: string;
  body: string;
}

export interface VisaFinderEvaluation {
  outcomeType: 'service_recommendation' | 'consultation_recommended';
  questionnaireVersion: string;
  purpose: VisaFinderPurposeId;
  purposeLabel: string;
  heading: string;
  subheading: string;
  primaryService: VisaFinderServiceConfig | null;
  rationaleSummary: string;
  whyRelevant: string[];
  keyConsiderations: string[];
  furtherAssessmentAreas: string[];
  alternatives: VisaFinderAlternativeService[];
  urgentNotice: VisaFinderUrgentNotice | null;
  assessmentFlags: string[];
  recommendedConsultationService: string;
  answeredSummary: VisaFinderAnsweredItem[];
}

/**
 * Returns the active, visible follow-up questions for the currently selected purpose and answers.
 */
export function getActiveQuestions(
  answers: VisaFinderAnswers
): VisaFinderQuestionConfig[] {
  if (!answers.purpose) return [];
  const list = VISA_FINDER_QUESTIONS[answers.purpose] ?? [];
  return list.filter((q) => (q.visibleWhen ? q.visibleWhen(answers) : true));
}

/**
 * Clears any downstream answers that no longer belong to the active pathway or visible question set.
 * Runs iteratively so cascading conditional dependencies are pruned deterministically.
 */
export function pruneIrrelevantAnswers(
  answers: VisaFinderAnswers
): VisaFinderAnswers {
  if (!answers.purpose) return {};

  let current: VisaFinderAnswers = { purpose: answers.purpose };
  const allPathwayQuestions = VISA_FINDER_QUESTIONS[answers.purpose] ?? [];

  for (const question of allPathwayQuestions) {
    const isVisible = question.visibleWhen ? question.visibleWhen(current) : true;
    if (!isVisible) continue;
    const rawVal = answers[question.id];
    if (typeof rawVal === 'string') {
      const allowed = question.options.some((opt) => opt.value === rawVal);
      if (allowed) {
        current = {
          ...current,
          [question.id]: rawVal,
        };
      }
    }
  }

  return current;
}

/**
 * Builds a clean, non-sensitive summary of the visitor's active responses for display or optional sharing.
 */
export function buildAnsweredSummary(
  answers: VisaFinderAnswers
): VisaFinderAnsweredItem[] {
  const pruned = pruneIrrelevantAnswers(answers);
  const items: VisaFinderAnsweredItem[] = [];

  if (pruned.purpose) {
    const purposeOpt = getPurposeOption(pruned.purpose);
    items.push({
      questionId: 'purpose',
      questionLabel: 'Primary goal',
      answerValue: pruned.purpose,
      answerLabel: purposeOpt?.label ?? pruned.purpose,
    });
  }

  const active = getActiveQuestions(pruned);
  for (const q of active) {
    const val = pruned[q.id];
    if (!val) continue;
    const matched = q.options.find((o) => o.value === val);
    items.push({
      questionId: q.id,
      questionLabel: q.summaryLabel,
      answerValue: val,
      answerLabel: matched?.label ?? val,
    });
  }

  return items;
}

function collectOptionFlags(answers: VisaFinderAnswers): string[] {
  const flags = new Set<string>();
  const active = getActiveQuestions(answers);
  for (const q of active) {
    const val = answers[q.id];
    if (!val) continue;
    const opt = q.options.find((o) => o.value === val);
    opt?.flags?.forEach((flag) => flags.add(flag));
  }
  return Array.from(flags);
}

function uniqueStrings(list: string[]): string[] {
  return Array.from(new Set(list.filter((s) => s.trim().length > 0)));
}

function alt(
  slug: ServiceSlug,
  reason: string
): VisaFinderAlternativeService {
  return {
    service: VISA_FINDER_SERVICES[slug],
    reason,
  };
}

/**
 * Evaluates a completed (or updated) Visa Finder session using transparent, deterministic rules
 * aligned with verified PRA, BI, and DOLE guidance.
 */
export function evaluateVisaFinder(
  rawAnswers: VisaFinderAnswers
): VisaFinderEvaluation {
  const answers = pruneIrrelevantAnswers(rawAnswers);
  const purpose: VisaFinderPurposeId = answers.purpose ?? 'not-sure';
  const purposeOpt = getPurposeOption(purpose);
  const purposeLabel = purposeOpt?.label ?? 'General immigration guidance';
  const answeredSummary = buildAnsweredSummary(answers);
  const flags = new Set<string>(collectOptionFlags(answers));

  // Helper to build final object cleanly
  const finalize = (config: {
    outcomeType: 'service_recommendation' | 'consultation_recommended';
    primarySlug: ServiceSlug | null;
    rationaleSummary: string;
    whyRelevant: string[];
    keyConsiderations: string[];
    furtherAssessmentAreas: string[];
    alternatives?: VisaFinderAlternativeService[];
    urgentNotice?: VisaFinderUrgentNotice | null;
    consultationService?: string;
  }): VisaFinderEvaluation => {
    const primaryService = config.primarySlug
      ? VISA_FINDER_SERVICES[config.primarySlug]
      : null;

    // Never duplicate the primary service inside alternatives and cap at 2
    const dedupedAlternatives: VisaFinderAlternativeService[] = [];
    const seen = new Set<string>(primaryService ? [primaryService.id] : []);
    for (const item of config.alternatives ?? []) {
      if (!seen.has(item.service.id) && dedupedAlternatives.length < 2) {
        seen.add(item.service.id);
        dedupedAlternatives.push(item);
      }
    }

    const isFallback =
      config.outcomeType === 'consultation_recommended' || !primaryService;

    return {
      outcomeType: isFallback ? 'consultation_recommended' : 'service_recommendation',
      questionnaireVersion: VISA_FINDER_VERSION,
      purpose,
      purposeLabel,
      heading: isFallback
        ? "Let's find the right option together."
        : 'Your potential visa pathway.',
      subheading: isFallback
        ? 'Your circumstances involve details that are best reviewed directly with an Expath consultant before selecting a specific filing.'
        : "Based on the information you've provided, the following immigration service may be relevant to your circumstances.",
      primaryService: isFallback ? null : primaryService,
      rationaleSummary: config.rationaleSummary,
      whyRelevant: uniqueStrings(config.whyRelevant),
      keyConsiderations: uniqueStrings(config.keyConsiderations),
      furtherAssessmentAreas: uniqueStrings(config.furtherAssessmentAreas),
      alternatives: dedupedAlternatives,
      urgentNotice: config.urgentNotice ?? null,
      assessmentFlags: Array.from(flags),
      recommendedConsultationService:
        config.consultationService ??
        primaryService?.consultationOption ??
        'Not Sure Yet — General Assessment',
      answeredSummary,
    };
  };

  // =========================================================================
  // 1. RETIREMENT PATHWAY — SRRV
  // =========================================================================
  if (purpose === 'retirement') {
    const age = answers.ret_age_range;
    const background = answers.ret_background;
    const stay = answers.ret_stay_horizon;
    const location = answers.ret_location;

    if (age === 'under_40') {
      flags.add('age_verification_needed');
      return finalize({
        outcomeType: 'consultation_recommended',
        primarySlug: null,
        rationaleSummary:
          'Standard SRRV retirement programs carry minimum age criteria set by the Philippine Retirement Authority. Because you indicated you are under 40, an individualized consultation is the best way to review alternative lawful stay or residency options.',
        whyRelevant: [
          'Philippine Retirement Authority (PRA) retirement tracks are subject to statutory and circular age minimums.',
          'Depending on your family ties, employment plans, or visiting schedule, another lawful Philippine visa category may be more suitable.',
        ],
        keyConsiderations: [
          'Do not rely on outdated retirement age or deposit figures; PRA guidelines change via official circulars.',
          'Extended exploratory stays may begin with lawful temporary visitor extensions while long-term options are reviewed.',
        ],
        furtherAssessmentAreas: [
          'Whether another long-term residency, marriage, or employment pathway matches your circumstances',
          'Short-term stay planning if you intend to visit the Philippines first',
        ],
        alternatives: [
          alt(
            '9a-tourist-visa-extension',
            'Relevant if you plan to spend extended time exploring the Philippines as a temporary visitor while assessing long-term options.'
          ),
          alt(
            'srrv-retirement-visa',
            'Helpful as a long-term reference so you can review how PRA retirement residency is structured for future planning.'
          ),
        ],
        consultationService: 'Not Sure Yet — General Assessment',
      });
    }

    const whyRelevant: string[] = [
      "The Special Resident Retiree's Visa (SRRV) is the Philippines' primary indefinite-stay residency pathway administered through the Philippine Retirement Authority (PRA) and Bureau of Immigration.",
    ];
    const keyConsiderations: string[] = [
      'PRA maintains distinct retirement categories — including SRRV Classic and SRRV Courtesy / Expanded Courtesy — each with verified age, background, and visa deposit requirements.',
      'Visa deposit amounts, pension rules, and documentary requirements are established by current PRA circulars and confirmed individually during consultation.',
    ];
    const furtherAssessment: string[] = [
      'Confirmation of current PRA deposit and documentary requirements for your exact profile and nationality',
      'Apostille or authentication planning for police clearances and civil registry documents',
    ];

    if (background === 'former_filipino') {
      whyRelevant.push(
        'As a former Filipino citizen, you may be assessed under specialized PRA Courtesy retirement provisions rather than standard foreign-national tiers.'
      );
      furtherAssessment.push(
        'Verification of proof of former Philippine citizenship for Courtesy category review'
      );
    } else if (background === 'special_retired_officer') {
      whyRelevant.push(
        'Retired diplomats, recognized international organization officials, and eligible retired military officers may qualify for specialized PRA Courtesy categories subject to official verification.'
      );
      furtherAssessment.push(
        'Verification of official retirement orders and bilateral eligibility under PRA Courtesy rules'
      );
    }

    if (answers.ret_dependents === 'with_dependents') {
      keyConsiderations.push(
        'A legally married spouse and eligible unmarried minor dependents may generally be included alongside the principal retiree, subject to civil documentation and applicable PRA deposit rules.'
      );
      furtherAssessment.push(
        'Document apostille review for marriage and birth certificates of accompanying dependents'
      );
    }

    if (location === 'inside') {
      keyConsiderations.push(
        'Applicants already inside the Philippines must maintain a valid underlying entry status while PRA medical, clearance, and bank deposit steps are completed.'
      );
    } else if (location === 'outside') {
      keyConsiderations.push(
        'Preparing apostilled police clearances and civil records before departing for the Philippines helps streamline PRA enrollment after arrival.'
      );
    }

    if (age === 'prefer_not_to_say' || answers.ret_pension === 'unsure') {
      furtherAssessment.push(
        'Review of exact age bracket and pension documentation to identify the most appropriate PRA category'
      );
    }

    const alternatives: VisaFinderAlternativeService[] = [];
    if (stay === 'seasonal_or_exploring' || location === 'inside') {
      alternatives.push(
        alt(
          '9a-tourist-visa-extension',
          stay === 'seasonal_or_exploring'
            ? 'Useful if you prefer to spend a few months exploring the Philippines before committing to an SRRV enrollment.'
            : 'Often used to maintain lawful interim stay inside the Philippines while SRRV clearances and PRA filing are processed.'
        )
      );
    }

    return finalize({
      outcomeType: 'service_recommendation',
      primarySlug: 'srrv-retirement-visa',
      rationaleSummary:
        'Your plans align with exploring the Special Resident Retiree’s Visa (SRRV), subject to confirming your exact PRA category, documentation, and current program guidelines.',
      whyRelevant,
      keyConsiderations,
      furtherAssessmentAreas: furtherAssessment,
      alternatives,
    });
  }

  // =========================================================================
  // 2. MARRIAGE PATHWAY — 13A
  // =========================================================================
  if (purpose === 'marriage') {
    const legalStatus = answers.mar_legal_status;
    const isExpired = answers.mar_current_status === 'expired_or_unsure';

    const urgentNotice: VisaFinderUrgentNotice | null = isExpired
      ? {
          title: 'Prompt status verification recommended',
          body: 'Because your authorized stay may have expired or is uncertain, we recommend contacting Expath Philippines and checking your Bureau of Immigration record promptly before initiating a residency filing.',
        }
      : null;

    if (legalStatus === 'planning_marriage' || legalStatus === 'not_married') {
      flags.add('case_specific_bi_review');
      return finalize({
        outcomeType: 'consultation_recommended',
        primarySlug: null,
        rationaleSummary:
          'The 13(a) Marriage Visa requires a legally valid marriage to a Filipino citizen recognized under Philippine law. Until a legal marriage exists and is registered, another temporary or long-term option should be discussed.',
        whyRelevant: [
          'Section 13(a) immigrant residency is only available to foreign spouses legally married to a Philippine citizen.',
          'An Expath consultant can help you plan your lawful stay now and prepare documentation if you plan to marry in the future.',
        ],
        keyConsiderations: [
          'Maintaining continuous lawful stay (such as through timely tourist visa extensions) protects your eligibility for future residency filings.',
          'Nationality reciprocity, PSA civil registration, and documentary timelines should be verified ahead of time.',
        ],
        furtherAssessmentAreas: [
          'Lawful short-term or alternative residency options available to you today',
          'Documentation steps if you plan to solemnize and register a marriage in the Philippines or abroad',
        ],
        alternatives: [
          alt(
            '9a-tourist-visa-extension',
            'May help you maintain lawful temporary stay in the Philippines while planning next steps.'
          ),
          alt(
            '13a-marriage-visa',
            'Helpful as an informational guide if you plan to marry a Filipino citizen and later apply for spousal residency.'
          ),
        ],
        urgentNotice,
        consultationService: 'Not Sure Yet — General Assessment',
      });
    }

    const whyRelevant: string[] = [
      'Because you are legally married to a Filipino citizen, the 13(a) Non-Quota Immigrant Visa by Marriage may be a relevant permanent residency pathway.',
    ];
    if (answers.mar_goal === 'probationary_to_permanent') {
      whyRelevant.push(
        'Holders of a 1-year Probationary 13(a) visa must file for amendment to Permanent Resident status before the probationary period expires.'
      );
    }

    const keyConsiderations: string[] = [
      'Nationality reciprocity applies: eligibility depends on whether your country of citizenship grants reciprocal residency privileges to Filipino citizens.',
      'Marital documentation, immigration status, and clean Bureau of Immigration / NBI standing are evaluated by the Bureau of Immigration.',
      'Not every foreign spouse automatically qualifies for 13(a); where reciprocity or other conditions do not align, an alternative lawful pathway may need to be discussed.',
    ];

    const furtherAssessment: string[] = [
      'Verification of your nationality against current Bureau of Immigration 13(a) reciprocity lists',
      'Review of your PSA Marriage Certificate or registered Report of Marriage for exact name and civil-record consistency',
    ];

    if (legalStatus === 'married_abroad') {
      furtherAssessment.push(
        'Confirmation that your foreign marriage has been officially registered via Report of Marriage (ROM) with Philippine authorities'
      );
    }
    if (answers.mar_location === 'outside') {
      furtherAssessment.push(
        'Whether filing through a Philippine Embassy/Consulate abroad or coordinating entry for an in-country Bureau of Immigration filing best fits your timeline'
      );
    }
    if (answers.mar_current_status === 'other_visa') {
      furtherAssessment.push(
        'Whether your existing visa requires a downgrade or cancellation before converting to 13(a) status'
      );
    }

    const alternatives: VisaFinderAlternativeService[] = [];
    if (answers.mar_current_status === 'valid_tourist' || answers.mar_location === 'outside') {
      alternatives.push(
        alt(
          '9a-tourist-visa-extension',
          'Generally required to keep your temporary visitor stay continuously valid while a 13(a) petition is evaluated by the Bureau of Immigration.'
        )
      );
    }
    if (answers.mar_current_status === 'other_visa') {
      alternatives.push(
        alt(
          'visa-downgrade',
          'May be relevant if you currently hold an employer-sponsored or other long-term visa that must be reverted before a 13(a) conversion.'
        )
      );
    }

    return finalize({
      outcomeType: 'service_recommendation',
      primarySlug: '13a-marriage-visa',
      rationaleSummary:
        'Your marital status aligns with exploring the 13(a) Marriage Visa, subject to confirming nationality reciprocity, civil registry records, and current immigration standing.',
      whyRelevant,
      keyConsiderations,
      furtherAssessmentAreas: furtherAssessment,
      alternatives,
      urgentNotice,
    });
  }

  // =========================================================================
  // 3. EMPLOYMENT PATHWAY — 9G
  // =========================================================================
  if (purpose === 'employment') {
    const sponsor = answers.emp_sponsor;
    const scenario = answers.emp_scenario;
    const status = answers.emp_location_status;
    const isExpired = status === 'expired_or_unsure';

    const urgentNotice: VisaFinderUrgentNotice | null = isExpired
      ? {
          title: 'Immediate immigration status review recommended',
          body: 'If your authorized stay has expired or is uncertain, please contact Expath Philippines and verify your standing with the Bureau of Immigration promptly before pursuing an employment visa filing.',
        }
      : null;

    if (sponsor === 'self_employed_or_remote' || sponsor === 'no_employer') {
      flags.add('no_philippine_employer');
      return finalize({
        outcomeType: 'consultation_recommended',
        primarySlug: null,
        rationaleSummary:
          'A Philippine (9G) Pre-Arranged Employment Visa requires sponsorship by a duly registered Philippine company. Without a Philippine sponsoring employer, an individualized consultation is needed to review lawful stay or alternative options.',
        whyRelevant: [
          'A commercial (9G) working visa cannot be self-sponsored and requires a registered Philippine employer alongside DOLE authorization.',
          'A temporary visitor or tourist visa does not automatically authorize local employment in the Philippines.',
        ],
        keyConsiderations: [
          'Depending on your longer-term plans, corporate setup, retirement residency, or lawful temporary stay rules may need careful review.',
          'Working locally without appropriate DOLE and Bureau of Immigration authorization can result in immigration violations.',
        ],
        furtherAssessmentAreas: [
          'Clarifying whether your work activities require Philippine work authorization under DOLE and BI rules',
          'Reviewing lawful stay or residency alternatives suited to your personal situation',
        ],
        alternatives: [
          alt(
            '9g-working-visa',
            'Relevant reference if you later secure sponsorship from a Philippine-registered company.'
          ),
          alt(
            '9a-tourist-visa-extension',
            'Relevant for maintaining lawful temporary visitor status only — does not authorize local employment.'
          ),
        ],
        urgentNotice,
        consultationService: 'Not Sure Yet — General Assessment',
      });
    }

    if (scenario === 'employment_ending') {
      flags.add('case_specific_bi_review');
      return finalize({
        outcomeType: 'service_recommendation',
        primarySlug: 'visa-downgrade',
        rationaleSummary:
          'When Philippine employment under a sponsored work visa ends, formally downgrading the visa and addressing any linked DOLE AEP is commonly evaluated — subject to reviewing your exact visa type and departure or transition plans.',
        whyRelevant: [
          'Employer-sponsored visas such as the (9G) are tied to the petitioning company.',
          'A Visa Downgrade converts an ended long-term visa back to 9(a) temporary visitor status so you can lawfully depart or transition to another visa.',
        ],
        keyConsiderations: [
          'Do not assume every employment change follows the identical sequence; current validity dates, employer release letters, and AEP cancellation must be verified.',
          'An Emigration Clearance Certificate (ECC) may also apply if you plan to leave the Philippines after downgrading.',
        ],
        furtherAssessmentAreas: [
          'Reviewing your current (9G) visa validity, ACR I-Card, and DOLE AEP cancellation requirements',
          'Sequencing departure clearance or transition to a new visa without gaps in lawful status',
        ],
        alternatives: [
          alt(
            'ecc',
            'Frequently required when departing the Philippines after downgrading or cancelling a work visa.'
          ),
          alt(
            '9g-working-visa',
            'Relevant if you intend to transfer to a new Philippine-registered employer after properly clearing your prior sponsorship.'
          ),
        ],
        urgentNotice,
      });
    }

    const whyRelevant: string[] = [
      'The (9G) Pre-Arranged Employment Visa is the standard commercial employment visa for foreign professionals sponsored by a Philippine-registered employer.',
    ];
    if (scenario === 'changing_employers') {
      whyRelevant.push(
        'Because (9G) visas are employer-specific, changing Philippine employers typically involves coordinating cancellation/downgrade of the previous sponsorship before filing under the new employer.'
      );
    }

    const keyConsiderations: string[] = [
      'Most commercial (9G) applications require a Department of Labor and Employment (DOLE) Alien Employment Permit (AEP), including labor market publication where applicable.',
      'A temporary visitor or tourist visa does not authorize local employment; working prior to securing appropriate interim or approved authorization is not permitted.',
      'Both employer corporate registrations (SEC/DTI, permits, BIR) and employee credentials are evaluated by DOLE and the Bureau of Immigration.',
    ];

    const furtherAssessment: string[] = [
      'Confirmation of the sponsoring Philippine company’s corporate filings and DOLE AEP eligibility',
      'Whether an interim Provisional Work Permit (PWP) is needed while the (9G) petition is pending',
    ];
    if (sponsor === 'in_discussions') {
      furtherAssessment.push(
        'Formalizing the employment contract and employer sponsorship commitment before initiating DOLE/BI filings'
      );
    }
    if (status === 'other_visa') {
      furtherAssessment.push(
        'Whether your existing visa (such as 13A or SRRV) already carries distinct work or AEP rules rather than requiring a (9G) conversion'
      );
    }

    const alternatives: VisaFinderAlternativeService[] = [];
    if (scenario === 'changing_employers' || status === 'active_9g') {
      alternatives.push(
        alt(
          'visa-downgrade',
          'May be required before filing a new (9G) under a different Philippine employer; verify your current visa status first.'
        )
      );
    }
    if (status === 'tourist_entry') {
      alternatives.push(
        alt(
          '9a-tourist-visa-extension',
          'May be needed to maintain lawful temporary stay while DOLE AEP and (9G) processing are underway (note: does not itself authorize work).'
        )
      );
    }

    return finalize({
      outcomeType: 'service_recommendation',
      primarySlug: '9g-working-visa',
      rationaleSummary:
        'With a Philippine sponsoring employer, the (9G) Pre-Arranged Employment Visa — coordinated with DOLE AEP requirements — may be the appropriate pathway to explore.',
      whyRelevant,
      keyConsiderations,
      furtherAssessmentAreas: furtherAssessment,
      alternatives,
      urgentNotice,
    });
  }

  // =========================================================================
  // 4. TOURIST EXTENSION PATHWAY — 9A
  // =========================================================================
  if (purpose === 'tourist-extension') {
    const location = answers.tour_location;
    const validity = answers.tour_validity;
    const isExpiredOrUnsure = validity === 'expired' || validity === 'unsure';

    if (isExpiredOrUnsure) {
      flags.add('expired_authorized_stay');
      flags.add('case_specific_bi_review');
      return finalize({
        outcomeType: 'consultation_recommended',
        primarySlug: null,
        rationaleSummary:
          'Because your authorized stay has expired or may have expired, an ordinary tourist extension cannot be assumed to resolve the situation on its own. Individualized Bureau of Immigration assistance is recommended.',
        whyRelevant: [
          'Overstays are subject to Bureau of Immigration administrative assessment, penalties, and — depending on duration and history — additional clearance or reconsideration steps.',
          'A prompt review of your passport stamps and latest BI receipts helps determine the lawful path to regularize your stay or prepare for departure.',
        ],
        keyConsiderations: [
          'Do not assume that a routine 9(a) extension alone will clear an expired stay.',
          'Resolving an overstay promptly helps avoid compounding administrative penalties or airport departure delays.',
        ],
        furtherAssessmentAreas: [
          'Verification of your exact arrival date, last authorized stay date, and Bureau of Immigration record',
          'Whether overstay settlement, a Motion for Reconsideration, or exit clearance procedures apply',
        ],
        alternatives: [
          alt(
            '9a-tourist-visa-extension',
            'May be part of restoring temporary stay once any overstay assessments are reviewed and cleared by the Bureau of Immigration.'
          ),
          alt(
            'motion-for-reconsideration',
            'Only relevant in specific prolonged overstay or adverse BI order scenarios — requires individual record review.'
          ),
        ],
        urgentNotice: {
          title: 'Prompt immigration assistance recommended',
          body: 'Because you indicated that your authorized stay has expired or may have expired, please contact Expath Philippines and confirm your standing with the Bureau of Immigration promptly.',
        },
        consultationService: '9A Tourist Visa Extension',
      });
    }

    const urgentNotice: VisaFinderUrgentNotice | null =
      validity === 'expiring_soon'
        ? {
            title: 'Upcoming stay expiry date',
            body: 'Because your authorized stay is expiring soon, filing your extension ahead of your deadline helps prevent overstay penalties.',
          }
        : null;

    const whyRelevant: string[] = [
      'The 9(a) Temporary Visitor / Tourist Visa Extension allows eligible foreign visitors to maintain lawful stay beyond their initial visa-free or embassy-issued entry period.',
    ];
    if (location === 'outside') {
      whyRelevant.push(
        'Although extensions are filed after arriving in the Philippines, planning ahead helps you understand entry validity, extension intervals, and passport requirements.'
      );
    }

    const keyConsiderations: string[] = [
      'Available extension intervals, ACR I-Card triggers, and cumulative stay ceilings depend on your citizenship, entry classification, and current Bureau of Immigration rules.',
      'This tool does not calculate an official maximum stay or guaranteed extension period; exact eligibility is confirmed against your passport and BI record.',
      'A temporary visitor stay does not authorize local employment in the Philippines.',
    ];

    const furtherAssessment: string[] = [
      'Confirming your nationality’s entry category (visa-free vs. visa-required) and passport validity',
      'Checking whether an ACR I-Card or extended-stay clearance applies to your cumulative stay',
    ];

    if (answers.tour_previous_extensions === 'extended_long_term') {
      furtherAssessment.push(
        'Reviewing your cumulative stay length against current Bureau of Immigration limits and commissioner approval thresholds'
      );
    }

    const alternatives: VisaFinderAlternativeService[] = [];
    if (answers.tour_planned_duration === 'long_term_stay') {
      alternatives.push(
        alt(
          'srrv-retirement-visa',
          'Worth discussing if you are considering indefinite long-term living in the Philippines rather than recurring visitor extensions.'
        )
      );
    }
    if (
      answers.tour_planned_duration === 'several_months' ||
      answers.tour_previous_extensions === 'extended_long_term'
    ) {
      alternatives.push(
        alt(
          'ecc',
          'Important to keep in mind before departing internationally if your cumulative temporary stay reaches six months or longer.'
        )
      );
    }

    return finalize({
      outcomeType: 'service_recommendation',
      primarySlug: '9a-tourist-visa-extension',
      rationaleSummary:
        'Your responses indicate that a 9(a) Tourist Visa Extension may be relevant to keeping your temporary stay lawful, subject to verifying your nationality and passport record.',
      whyRelevant,
      keyConsiderations,
      furtherAssessmentAreas: furtherAssessment,
      alternatives,
      urgentNotice,
    });
  }

  // =========================================================================
  // 5. IMMIGRATION ASSISTANCE PATHWAY
  // =========================================================================
  if (purpose === 'immigration-concern') {
    const concern = answers.imm_concern;
    const urgency = answers.imm_urgency;
    const currentVisa = answers.imm_current_visa;
    const nextPlan = answers.imm_next_plan;

    const needsUrgentContact =
      concern === 'expired_stay' ||
      concern === 'adverse_decision' ||
      concern === 'unsure_status' ||
      urgency === 'imminent_deadline' ||
      urgency === 'received_notice';

    const urgentNotice: VisaFinderUrgentNotice | null = needsUrgentContact
      ? {
          title: 'Prompt consultation and official verification advised',
          body: 'Because you reported an expired authorized stay, an adverse immigration action, an imminent deadline, or uncertainty about your current status, we strongly recommend contacting Expath Philippines and verifying your standing with the Bureau of Immigration promptly.',
        }
      : null;

    if (concern === 'adverse_decision') {
      return finalize({
        outcomeType: 'service_recommendation',
        primarySlug: 'motion-for-reconsideration',
        rationaleSummary:
          'When a visa application receives an adverse Bureau of Immigration decision, a Motion for Reconsideration may be an avenue to explore — subject to strict filing windows and case-specific legal and factual review.',
        whyRelevant: [
          'A Motion for Reconsideration formally asks the Bureau of Immigration to review a specific adverse decision or order when permitted under BI rules.',
          'Reviewing the exact text and date of the Bureau of Immigration notice is essential before deciding whether an MR or another lawful option is appropriate.',
        ],
        keyConsiderations: [
          'No consultancy can guarantee reversal of an immigration decision, visa approval, or status regularization; adjudication rests exclusively with the Bureau of Immigration.',
          'Strict administrative deadlines frequently apply after receipt of an adverse ruling.',
        ],
        furtherAssessmentAreas: [
          'Inspecting the written Bureau of Immigration order, filing dates, and stated grounds for denial',
          'Evaluating whether supporting documentation addresses the Bureau’s findings or whether another lawful path is more appropriate',
        ],
        alternatives: [],
        urgentNotice,
      });
    }

    if (
      (concern === 'employment_ended' || concern === 'sponsorship_changed') &&
      currentVisa === 'employment_9g'
    ) {
      const alternatives: VisaFinderAlternativeService[] = [];
      if (nextPlan === 'depart_philippines') {
        alternatives.push(
          alt(
            'ecc',
            'Frequently required for international departure following a visa downgrade or cancellation.'
          )
        );
      } else if (nextPlan === 'transition_new_visa') {
        alternatives.push(
          alt(
            '9g-working-visa',
            'Relevant if transitioning to a new Philippine-registered employer after addressing your prior (9G) and AEP.'
          )
        );
      } else {
        alternatives.push(
          alt(
            '9a-tourist-visa-extension',
            'May be relevant after a downgrade if you need lawful temporary stay while deciding your next steps.'
          )
        );
      }

      return finalize({
        outcomeType: 'service_recommendation',
        primarySlug: 'visa-downgrade',
        rationaleSummary:
          'Because your employment or sponsorship changed while holding a (9G) visa, a Visa Downgrade may be relevant — subject to confirming your exact validity dates, AEP status, and corporate release records.',
        whyRelevant: [
          'A (9G) Pre-Arranged Employment Visa is tied to a specific sponsoring employer.',
          'Downgrading back to 9(a) temporary visitor status is often evaluated before departing the Philippines or applying under a new sponsor, though exact steps depend on your BI record.',
        ],
        keyConsiderations: [
          'Not every employment or sponsorship change follows the exact same procedure; AEP cancellation and BI timelines must be confirmed individually.',
          'Leaving the Philippines or starting work for a new company before properly resolving an existing (9G) visa can create compliance complications.',
        ],
        furtherAssessmentAreas: [
          'Confirming employer release documentation, DOLE AEP cancellation, and current BI validity',
          'Sequencing any Order to Leave, temporary stay extension, ECC, or new employer sponsorship',
        ],
        alternatives,
        urgentNotice,
      });
    }

    // Expired stay, non-9G sponsorship change, status change, unsure status, or other ->
    // Do NOT automatically prescribe MR or Visa Downgrade; recommend individualized consultation!
    const alternatives: VisaFinderAlternativeService[] = [];
    if (concern === 'expired_stay') {
      alternatives.push(
        alt(
          '9a-tourist-visa-extension',
          'May be evaluated alongside overstay clearance if you are eligible to restore lawful temporary stay.'
        ),
        alt(
          'motion-for-reconsideration',
          'Not required for every overstay — only considered when specific Bureau of Immigration orders or prolonged overstay rules apply.'
        )
      );
    } else if (concern === 'employment_ended' || concern === 'sponsorship_changed' || concern === 'status_change') {
      alternatives.push(
        alt(
          'visa-downgrade',
          'May be worth discussing if you hold an existing long-term visa that needs conversion back to temporary status first.'
        )
      );
      if (nextPlan === 'depart_philippines') {
        alternatives.push(
          alt(
            'ecc',
            'Worth reviewing if you plan to leave the Philippines after addressing your current visa status.'
          )
        );
      }
    }

    return finalize({
      outcomeType: 'consultation_recommended',
      primarySlug: null,
      rationaleSummary:
        'Your immigration concern requires case-specific verification of your Bureau of Immigration record before selecting a specific petition such as a Motion for Reconsideration, Visa Downgrade, or extension.',
      whyRelevant: [
        'Different Bureau of Immigration procedures apply depending on your exact visa history, passport stamps, stay duration, and any official notices issued.',
        'An individualized review helps avoid filing the wrong petition or missing a critical administrative requirement.',
      ],
      keyConsiderations: [
        'Do not assume a Motion for Reconsideration is needed for every overstay, or that a Visa Downgrade automatically applies to every sponsorship change.',
        'Immigration approvals, clearances, and status regularization decisions rest exclusively with the Philippine Bureau of Immigration.',
      ],
      furtherAssessmentAreas: [
        'Direct review of your latest passport arrival stamp, visa implementation stamp, ACR I-Card, and official BI receipts',
        'Confirming the correct lawful sequence for regularizing status, transitioning visas, or preparing for departure',
      ],
      alternatives,
      urgentNotice,
      consultationService: 'Annual Report / Other BI Assistance',
    });
  }

  // =========================================================================
  // 6. DEPARTURE PATHWAY — ECC
  // =========================================================================
  if (purpose === 'departure') {
    const location = answers.dep_location;
    const status = answers.dep_status;
    const length = answers.dep_length;
    const depType = answers.dep_type;
    const timing = answers.dep_timing;

    const isUncertainOrExpired =
      status === 'expired_or_unsure' || length === 'unsure';
    const isApproaching = timing === 'within_2_weeks';

    const urgentNotice: VisaFinderUrgentNotice | null =
      status === 'expired_or_unsure'
        ? {
            title: 'Verify immigration standing before travelling',
            body: 'Because your authorized stay may have expired or your status is uncertain, please contact Expath Philippines and confirm your Bureau of Immigration record promptly before heading to the airport.',
          }
        : isApproaching && (isUncertainOrExpired || status === 'downgraded_or_cancelled' || length === '6_months_or_more')
        ? {
            title: 'Approaching departure date',
            body: 'Because you plan to depart within two weeks, verify your exact Emigration Clearance Certificate (ECC) requirements and BI office processing times promptly to avoid airport delays.',
          }
        : null;

    // Short tourist stay under 6 months or SRRV temporary departure -> explain ECC may NOT be required
    if (
      location === 'inside' &&
      status === 'tourist_9a' &&
      length === 'under_6_months'
    ) {
      return finalize({
        outcomeType: 'service_recommendation',
        primarySlug: 'ecc',
        rationaleSummary:
          'Not every departing foreign national requires an Emigration Clearance Certificate. Temporary visitors staying under six months with valid status generally do not require an ECC-A, though confirming your exact arrival and receipt dates is always prudent.',
        whyRelevant: [
          'Under Bureau of Immigration guidelines, ECC-A is generally triggered for temporary visitors who have stayed in the Philippines for six months or more, or following certain visa downgrades/cancellations.',
          'Reviewing the ECC guide helps you confirm that no special BI clearance applies to your specific record before flying.',
        ],
        keyConsiderations: [
          'Ensure your current 9(a) authorized stay covers your actual departure date so you do not incur airport overstay penalties.',
          'Clearance rules depend strictly on your Bureau of Immigration record and exact cumulative days stayed.',
        ],
        furtherAssessmentAreas: [
          'Double-checking exact arrival and exit dates to confirm your stay remains below the 6-month threshold',
          'Confirming all prior extension receipts and passport stamps are intact for airport immigration inspection',
        ],
        alternatives: [
          alt(
            '9a-tourist-visa-extension',
            'Relevant if your departure date falls after your current authorized stay expires.'
          ),
        ],
        urgentNotice,
      });
    }

    if (status === 'srrv_holder' && depType === 'temporary') {
      return finalize({
        outcomeType: 'service_recommendation',
        primarySlug: 'ecc',
        rationaleSummary:
          'Active SRRV holders departing temporarily are generally exempt from standard Bureau of Immigration ECC requirements under PRA privileges, whereas permanent cancellation involves formal PRA/BI exit steps.',
        whyRelevant: [
          'Understanding how SRRV departure privileges differ from standard BI ECC-A and ECC-B procedures helps prevent unnecessary filings or airport confusion.',
          'Confirming your PRA SRRV ID validity and current travel rules prior to departure ensures smooth airport clearance.',
        ],
        keyConsiderations: [
          'Active SRRV status and a current PRA SRRV ID should be verified before travel.',
          'If you intend to cancel your SRRV permanently rather than travel temporarily, formal PRA cancellation and BI exit procedures apply.',
        ],
        furtherAssessmentAreas: [
          'Confirming your PRA SRRV ID is current and in good standing ahead of your trip',
          'Checking whether Philippine travel tax rules apply based on the length of your continuous stay',
        ],
        alternatives: [
          alt(
            'srrv-retirement-visa',
            'Review SRRV residency privileges and ongoing PRA compliance details.'
          ),
        ],
        urgentNotice,
      });
    }

    const whyRelevant: string[] = [
      'An Emigration Clearance Certificate (ECC) may be required by the Bureau of Immigration depending on your immigration status, length of stay, and whether you are departing temporarily or permanently.',
    ];
    if (status === 'resident_or_work_visa' && depType === 'temporary') {
      whyRelevant.push(
        'Holders of valid immigrant or non-immigrant visas (such as 13A or 9G) with valid ACR I-Cards leaving temporarily are generally assessed under ECC-B / Re-entry Permit procedures.'
      );
    } else if (
      status === 'downgraded_or_cancelled' ||
      length === '6_months_or_more' ||
      depType === 'permanent'
    ) {
      whyRelevant.push(
        'Extended temporary stays (six months or more), downgraded or cancelled visas, and permanent departures commonly involve ECC-A clearance prior to international exit.'
      );
    }

    const keyConsiderations: string[] = [
      'Not every departing foreign national requires an ECC; applicability and whether ECC-A or ECC-B applies depend on your exact Bureau of Immigration classification.',
      'ECC-A generally requires advance processing at a Bureau of Immigration office before your flight, whereas eligible ECC-B / re-entry fees follow separate BI procedures.',
      'Departure clearance and exit authorization remain solely under the authority of the Bureau of Immigration.',
    ];

    const furtherAssessment: string[] = [
      'Confirming whether ECC-A, ECC-B, or an exemption applies to your exact visa and stay history',
      'Checking current BI processing lead times, valid ACR I-Card standing, and Annual Report compliance before booking or flying',
    ];
    if (location === 'outside') {
      furtherAssessment.push(
        'Confirming that departure clearance applies to exits from inside the Philippines and clarifying any prior-stay compliance questions'
      );
    }

    const alternatives: VisaFinderAlternativeService[] = [];
    if (status === 'resident_or_work_visa' && depType === 'permanent') {
      alternatives.push(
        alt(
          'visa-downgrade',
          'Often evaluated when permanently ending an employer-sponsored or long-term visa prior to final departure.'
        )
      );
    }

    return finalize({
      outcomeType: 'service_recommendation',
      primarySlug: 'ecc',
      rationaleSummary:
        'Your departure details suggest reviewing Emigration Clearance Certificate (ECC) requirements — specifically confirming whether ECC-A, ECC-B, or another clearance step applies before your flight.',
      whyRelevant,
      keyConsiderations,
      furtherAssessmentAreas: furtherAssessment,
      alternatives,
      urgentNotice,
    });
  }

  // =========================================================================
  // 7. GENERAL GUIDANCE PATHWAY ("I'm not sure")
  // =========================================================================
  const intent = answers.gen_intent;
  const genStatus = answers.gen_current_status;
  const horizon = answers.gen_horizon;

  const urgentNotice: VisaFinderUrgentNotice | null =
    genStatus === 'expired_or_uncertain'
      ? {
          title: 'Verify your current stay promptly',
          body: 'Because your authorized stay may have expired or is uncertain, we recommend contacting Expath Philippines and confirming your Bureau of Immigration record promptly.',
        }
      : null;

  // Contradictory or insufficient answers -> intentional fallback without forcing a recommendation
  if (
    !intent ||
    intent === 'still_exploring' ||
    genStatus === 'expired_or_uncertain' ||
    (intent === 'long_term_living' && horizon === 'short_term') ||
    (intent === 'extended_visit' && horizon === 'long_term')
  ) {
    flags.add('insufficient_information');
    const alts: VisaFinderAlternativeService[] = [];
    if (intent === 'long_term_living') {
      alts.push(
        alt(
          'srrv-retirement-visa',
          'Worth reviewing if long-term retirement residency eventually becomes your goal.'
        ),
        alt(
          '9a-tourist-visa-extension',
          'Relevant if you intend to begin with a shorter temporary visit.'
        )
      );
    } else if (intent === 'extended_visit') {
      alts.push(
        alt(
          '9a-tourist-visa-extension',
          'Covers lawful temporary extensions while you evaluate long-term options.'
        ),
        alt(
          'srrv-retirement-visa',
          'One of the main long-term residency tracks if you plan to stay indefinitely.'
        )
      );
    }

    return finalize({
      outcomeType: 'consultation_recommended',
      primarySlug: null,
      rationaleSummary:
        'There is not enough specific information yet to point to a single visa pathway. An Expath consultant can review your goals, nationality, and timeline to outline the options that genuinely apply.',
      whyRelevant: [
        'Philippine visa eligibility depends on the combination of your primary purpose, citizenship, family or employer ties, and intended length of stay.',
        'Speaking with our Cebu consultancy team prevents pursuing an unsuitable category or overlooking a simpler lawful option.',
      ],
      keyConsiderations: [
        'We do not force a visa recommendation when key facts remain open or mixed.',
        'Official eligibility rules are set by the Bureau of Immigration, PRA, and DOLE and verified case by case.',
      ],
      furtherAssessmentAreas: [
        'Clarifying your primary goal in the Philippines (retirement, family, employment, or extended travel)',
        'Checking your citizenship, current immigration standing, and ideal timeline',
      ],
      alternatives: alts,
      urgentNotice,
      consultationService: 'Not Sure Yet — General Assessment',
    });
  }

  if (intent === 'long_term_living') {
    return finalize({
      outcomeType: 'service_recommendation',
      primarySlug: 'srrv-retirement-visa',
      rationaleSummary:
        'For long-term living in the Philippines, the Special Resident Retiree’s Visa (SRRV) is a common residency pathway to explore — subject to confirming PRA age, background, and program criteria.',
      whyRelevant: [
        'The SRRV provides indefinite residency for qualified foreign nationals and former Filipino citizens without repeated visitor extensions.',
      ],
      keyConsiderations: [
        'Age thresholds, deposit tiers, and category eligibility must be confirmed against current PRA rules.',
        'If you are married to a Filipino citizen or have a Philippine employer, a 13(a) or (9G) pathway may be more relevant.',
      ],
      furtherAssessmentAreas: [
        'Confirming whether you meet PRA age and documentary requirements',
        'Comparing SRRV against marriage or employment residency if applicable',
      ],
      alternatives: [
        alt(
          '13a-marriage-visa',
          'Relevant if you are legally married to a Filipino citizen.'
        ),
        alt(
          '9a-tourist-visa-extension',
          'Helpful if you plan to visit first while deciding on long-term residency.'
        ),
      ],
      urgentNotice,
    });
  }

  if (intent === 'family_connection') {
    return finalize({
      outcomeType: 'service_recommendation',
      primarySlug: '13a-marriage-visa',
      rationaleSummary:
        'If you are legally married to a Filipino citizen, the 13(a) Marriage Visa may be worth exploring; other family relationships require individualized assessment.',
      whyRelevant: [
        'Section 13(a) provides a permanent residency pathway for eligible foreign spouses of Philippine citizens, subject to nationality reciprocity.',
      ],
      keyConsiderations: [
        'Eligibility requires a legally recognized marriage and citizenship reciprocity verification.',
        'Unmarried partners or non-spousal family ties do not qualify under 13(a) and require reviewing alternative visa options.',
      ],
      furtherAssessmentAreas: [
        'Confirming legal marital status, civil registration, and nationality reciprocity',
      ],
      alternatives: [
        alt(
          '9a-tourist-visa-extension',
          'Relevant for maintaining lawful temporary stay while reviewing long-term family options.'
        ),
      ],
      urgentNotice,
    });
  }

  if (intent === 'work_or_business') {
    return finalize({
      outcomeType: 'service_recommendation',
      primarySlug: '9g-working-visa',
      rationaleSummary:
        'If a Philippine-registered company is sponsoring your role, the (9G) Pre-Arranged Employment Visa (with DOLE AEP) may be relevant; independent or remote work requires separate review.',
      whyRelevant: [
        'The (9G) visa is the primary employer-sponsored work visa in the Philippines.',
      ],
      keyConsiderations: [
        'A Philippine sponsoring entity and DOLE Alien Employment Permit (AEP) are generally required.',
        'A tourist visa does not authorize local employment.',
      ],
      furtherAssessmentAreas: [
        'Confirming whether you have a Philippine-registered sponsoring employer or require an alternative business/residency review',
      ],
      alternatives: [],
      urgentNotice,
    });
  }

  if (intent === 'extended_visit') {
    return finalize({
      outcomeType: 'service_recommendation',
      primarySlug: '9a-tourist-visa-extension',
      rationaleSummary:
        'For an extended temporary visit, the 9(a) Tourist Visa Extension may help you maintain lawful stay, subject to nationality rules and Bureau of Immigration limits.',
      whyRelevant: [
        'Allows eligible visitors inside the Philippines to extend their temporary stay before expiration.',
      ],
      keyConsiderations: [
        'Stay limits, ACR I-Card requirements, and departure clearances depend on nationality and cumulative duration.',
      ],
      furtherAssessmentAreas: [
        'Confirming your passport entry status and intended length of stay',
      ],
      alternatives: [
        alt(
          'ecc',
          'Relevant to review ahead of departure if your stay reaches six months or longer.'
        ),
      ],
      urgentNotice,
    });
  }

  // resolve_or_depart
  return finalize({
    outcomeType: 'consultation_recommended',
    primarySlug: null,
    rationaleSummary:
      'Checking visa compliance or preparing for departure depends closely on your exact visa classification and stay length. An Expath consultant can verify which clearance or status steps apply.',
    whyRelevant: [
      'Departure clearances (ECC-A / ECC-B), visa downgrades, and status checks vary significantly based on your current Bureau of Immigration record.',
    ],
    keyConsiderations: [
      'Confirming requirements ahead of your travel or expiry date avoids unexpected airport or administrative issues.',
    ],
    furtherAssessmentAreas: [
      'Reviewing your current visa stamp, stay length, and planned departure or transition dates',
    ],
    alternatives: [
      alt(
        'ecc',
        'Relevant when preparing to depart the Philippines after an extended stay or on an existing resident/work visa.'
      ),
      alt(
        'visa-downgrade',
        'Relevant if ending a long-term or employer-sponsored visa before departing or changing status.'
      ),
    ],
    urgentNotice,
    consultationService: 'Annual Report / Other BI Assistance',
  });
}

export function isQuestionAnswered(
  answers: VisaFinderAnswers,
  questionId: VisaFinderQuestionId
): boolean {
  const val = answers[questionId];
  return typeof val === 'string' && val.trim().length > 0;
}
