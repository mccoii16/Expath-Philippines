import test from 'node:test';
import assert from 'node:assert/strict';
import { VISA_SERVICES } from '../data/services';
import { CONSULTATION_SERVICE_OPTIONS } from './formValidation';
import { getRouteSeoMetadata, PUBLIC_SITEMAP_PATHS } from './seo';
import {
  VISA_FINDER_SERVICE_LIST,
  VISA_FINDER_SERVICES,
} from './visaFinderServiceConfig';
import {
  VISA_FINDER_PURPOSE_OPTIONS,
  VISA_FINDER_QUESTIONS,
  VISA_FINDER_VERSION,
  parseVisaFinderPurposeParam,
} from './visaFinderQuestions';
import {
  VISA_FINDER_DISCLAIMER,
  buildAnsweredSummary,
  evaluateVisaFinder,
  getActiveQuestions,
  pruneIrrelevantAnswers,
} from './visaFinderRules';
import { sanitizeVisaFinderInquiryMetadata } from './visaFinderInquiry';
import {
  _resetAnalyticsConversionCache,
  sanitizeAnalyticsPayload,
  trackVisaFinderInquiryConversion,
} from './analytics';

test('all 7 Expath services are configured with valid URLs, approved images, official sources, and consultation options', () => {
  const servicePaths = new Set(VISA_SERVICES.map((s) => s.path));
  const consultOptions = new Set<string>(CONSULTATION_SERVICE_OPTIONS);

  assert.equal(VISA_FINDER_SERVICE_LIST.length, 7);
  for (const cfg of VISA_FINDER_SERVICE_LIST) {
    assert.ok(servicePaths.has(cfg.servicePageUrl), `Invalid URL ${cfg.servicePageUrl}`);
    assert.ok(consultOptions.has(cfg.consultationOption), `Invalid consultation option ${cfg.consultationOption}`);
    assert.match(cfg.image.src, /^\/assets\/images\/services\/.+\.webp$/);
    assert.ok(cfg.officialSources.length >= 1);
    assert.ok(cfg.lastVerifiedDate.length === 10);
  }
});

test('parseVisaFinderPurposeParam strictly validates allowlisted purpose query parameters', () => {
  for (const opt of VISA_FINDER_PURPOSE_OPTIONS) {
    assert.equal(parseVisaFinderPurposeParam(opt.id), opt.id);
    assert.equal(parseVisaFinderPurposeParam(`  ${opt.id.toUpperCase()}  `), opt.id);
  }
  assert.equal(parseVisaFinderPurposeParam(''), null);
  assert.equal(parseVisaFinderPurposeParam(null), null);
  assert.equal(parseVisaFinderPurposeParam('unknown-visa'), null);
  assert.equal(parseVisaFinderPurposeParam('<script>alert(1)</script>'), null);
});

test('Pathway 1: Retirement inquiry recommends SRRV without inventing deposits and flags under-40 for consultation', () => {
  const standard = evaluateVisaFinder({
    purpose: 'retirement',
    ret_location: 'outside',
    ret_age_range: '50_plus',
    ret_background: 'former_filipino',
    ret_pension: 'yes',
    ret_dependents: 'with_dependents',
    ret_stay_horizon: 'long_term',
  });

  assert.equal(standard.outcomeType, 'service_recommendation');
  assert.equal(standard.primaryService?.id, 'srrv-retirement-visa');
  assert.equal(standard.recommendedConsultationService, 'SRRV Retirement Visa');
  assert.ok(standard.assessmentFlags.includes('former_filipino_courtesy_review'));
  assert.ok(standard.assessmentFlags.includes('dependents_included'));

  // Under 40 should NOT automatically qualify for SRRV
  const under40 = evaluateVisaFinder({
    purpose: 'retirement',
    ret_location: 'inside',
    ret_age_range: 'under_40',
    ret_background: 'foreign_national',
    ret_pension: 'no',
    ret_dependents: 'solo',
    ret_stay_horizon: 'long_term',
  });
  assert.equal(under40.outcomeType, 'consultation_recommended');
  assert.equal(under40.primaryService, null);
  assert.equal(under40.heading, "Let's find the right option together.");
});

test('Pathway 2: Marriage inquiry recommends 13A for legally married foreign spouses and flags reciprocity & non-married cases', () => {
  const married = evaluateVisaFinder({
    purpose: 'marriage',
    mar_legal_status: 'married_abroad',
    mar_location: 'inside',
    mar_citizenship_reciprocity: 'standard_foreign',
    mar_current_status: 'valid_tourist',
    mar_goal: 'initial_application',
  });

  assert.equal(married.outcomeType, 'service_recommendation');
  assert.equal(married.primaryService?.id, '13a-marriage-visa');
  assert.ok(married.assessmentFlags.includes('reciprocity_verification_needed'));
  assert.ok(married.assessmentFlags.includes('foreign_marriage_registration_check'));
  assert.ok(
    married.keyConsiderations.some((c) => /reciprocity/i.test(c)),
    'Must highlight nationality reciprocity'
  );

  // Unmarried partner should NOT be automatically classified as eligible for 13A
  const unmarried = evaluateVisaFinder({
    purpose: 'marriage',
    mar_legal_status: 'not_married',
    mar_location: 'outside',
    mar_citizenship_reciprocity: 'standard_foreign',
  });
  assert.equal(unmarried.outcomeType, 'consultation_recommended');
  assert.equal(unmarried.primaryService, null);
});

test('Pathway 3: Employment inquiry recommends 9G with employer sponsorship and flags self-employed/no-employer cases', () => {
  const sponsored = evaluateVisaFinder({
    purpose: 'employment',
    emp_sponsor: 'confirmed_employer',
    emp_scenario: 'new_application',
    emp_location_status: 'tourist_entry',
    emp_aep: 'not_yet',
  });

  assert.equal(sponsored.outcomeType, 'service_recommendation');
  assert.equal(sponsored.primaryService?.id, '9g-working-visa');
  assert.ok(
    sponsored.keyConsiderations.some((c) => /Alien Employment Permit/i.test(c)),
    'Must explain DOLE AEP considerations'
  );
  assert.ok(
    sponsored.keyConsiderations.some((c) => /does not authorize/i.test(c)),
    'Must not imply tourist visa authorizes work'
  );

  const remoteNoEmployer = evaluateVisaFinder({
    purpose: 'employment',
    emp_sponsor: 'self_employed_or_remote',
    emp_location_status: 'tourist_entry',
  });
  assert.equal(remoteNoEmployer.outcomeType, 'consultation_recommended');
  assert.equal(remoteNoEmployer.primaryService, null);
  assert.ok(remoteNoEmployer.assessmentFlags.includes('no_philippine_employer'));
});

test('Pathway 4: Tourist extension recommends 9A for valid stay and flags expired stay with urgent notice', () => {
  const validStay = evaluateVisaFinder({
    purpose: 'tourist-extension',
    tour_location: 'inside',
    tour_entry_type: 'visa_free',
    tour_validity: 'valid',
    tour_previous_extensions: 'none',
    tour_planned_duration: 'several_months',
  });
  assert.equal(validStay.outcomeType, 'service_recommendation');
  assert.equal(validStay.primaryService?.id, '9a-tourist-visa-extension');
  assert.equal(validStay.urgentNotice, null);

  const expiredStay = evaluateVisaFinder({
    purpose: 'tourist-extension',
    tour_location: 'inside',
    tour_entry_type: 'visa_free',
    tour_validity: 'expired',
    tour_previous_extensions: 'one_or_more',
    tour_planned_duration: 'short_extension',
  });
  assert.equal(expiredStay.outcomeType, 'consultation_recommended');
  assert.equal(expiredStay.primaryService, null);
  assert.ok(expiredStay.urgentNotice !== null, 'Expired stay must display urgent notice');
  assert.ok(expiredStay.assessmentFlags.includes('expired_authorized_stay'));
});

test('Pathway 5: Immigration concern avoids blanket MR/Downgrade recommendations and triggers urgent notice when appropriate', () => {
  const expiredConcern = evaluateVisaFinder({
    purpose: 'immigration-concern',
    imm_concern: 'expired_stay',
    imm_urgency: 'imminent_deadline',
    imm_current_visa: 'tourist_9a',
    imm_next_plan: 'remain_legally',
  });
  // Must NOT automatically recommend MR for every overstay
  assert.equal(expiredConcern.outcomeType, 'consultation_recommended');
  assert.equal(expiredConcern.primaryService, null);
  assert.ok(expiredConcern.urgentNotice !== null);

  const adverseDecision = evaluateVisaFinder({
    purpose: 'immigration-concern',
    imm_concern: 'adverse_decision',
    imm_urgency: 'received_notice',
    imm_current_visa: 'other_visa',
  });
  assert.equal(adverseDecision.outcomeType, 'service_recommendation');
  assert.equal(adverseDecision.primaryService?.id, 'motion-for-reconsideration');
  assert.ok(adverseDecision.urgentNotice !== null);

  const ended9g = evaluateVisaFinder({
    purpose: 'immigration-concern',
    imm_concern: 'employment_ended',
    imm_urgency: 'no_immediate_deadline',
    imm_current_visa: 'employment_9g',
    imm_next_plan: 'depart_philippines',
  });
  assert.equal(ended9g.outcomeType, 'service_recommendation');
  assert.equal(ended9g.primaryService?.id, 'visa-downgrade');
  assert.ok(ended9g.alternatives.some((a) => a.service.id === 'ecc'));

  // Non-9G sponsorship change should not blindly force Visa Downgrade
  const non9gChange = evaluateVisaFinder({
    purpose: 'immigration-concern',
    imm_concern: 'sponsorship_changed',
    imm_urgency: 'no_immediate_deadline',
    imm_current_visa: 'other_visa',
    imm_next_plan: 'unsure',
  });
  assert.equal(non9gChange.outcomeType, 'consultation_recommended');
  assert.equal(non9gChange.primaryService, null);
});

test('Pathway 6: Departure inquiry provides ECC-A/ECC-B guidance without implying every traveler needs an ECC', () => {
  const shortTourist = evaluateVisaFinder({
    purpose: 'departure',
    dep_location: 'inside',
    dep_status: 'tourist_9a',
    dep_length: 'under_6_months',
    dep_type: 'temporary',
    dep_timing: 'over_6_weeks',
  });
  assert.equal(shortTourist.primaryService?.id, 'ecc');
  assert.match(shortTourist.rationaleSummary, /Not every departing foreign national/i);
  assert.equal(shortTourist.urgentNotice, null);

  const urgentLongStay = evaluateVisaFinder({
    purpose: 'departure',
    dep_location: 'inside',
    dep_status: 'tourist_9a',
    dep_length: '6_months_or_more',
    dep_type: 'permanent',
    dep_timing: 'within_2_weeks',
  });
  assert.equal(urgentLongStay.primaryService?.id, 'ecc');
  assert.ok(urgentLongStay.urgentNotice !== null, 'Approaching departure with 6+ months stay must alert promptly');
  assert.ok(urgentLongStay.whyRelevant.some((w) => /ECC-A/i.test(w)));

  const residentTemp = evaluateVisaFinder({
    purpose: 'departure',
    dep_location: 'inside',
    dep_status: 'resident_or_work_visa',
    dep_length: '6_months_or_more',
    dep_type: 'temporary',
    dep_timing: '2_to_6_weeks',
  });
  assert.ok(residentTemp.whyRelevant.some((w) => /ECC-B/i.test(w)));
});

test('Pathway 7: General guidance and contradictory/insufficient answers fall back gracefully', () => {
  const exploring = evaluateVisaFinder({
    purpose: 'not-sure',
    gen_intent: 'still_exploring',
    gen_location: 'outside',
    gen_horizon: 'unsure',
  });
  assert.equal(exploring.outcomeType, 'consultation_recommended');
  assert.equal(exploring.primaryService, null);
  assert.equal(exploring.heading, "Let's find the right option together.");

  const contradictory = evaluateVisaFinder({
    purpose: 'not-sure',
    gen_intent: 'long_term_living',
    gen_location: 'outside',
    gen_horizon: 'short_term',
  });
  assert.equal(contradictory.outcomeType, 'consultation_recommended');
  assert.equal(contradictory.primaryService, null);
  assert.ok(contradictory.assessmentFlags.includes('insufficient_information'));
});

test('pruneIrrelevantAnswers clears stale downstream answers when earlier selections or purpose change', () => {
  const insideTourist = {
    purpose: 'tourist-extension' as const,
    tour_location: 'inside' as const,
    tour_entry_type: 'visa_free' as const,
    tour_validity: 'expired' as const,
    tour_previous_extensions: 'one_or_more' as const,
    tour_planned_duration: 'short_extension' as const,
  };

  // Switching tour_location from inside -> outside must drop tour_validity & tour_previous_extensions
  const switchedOutside = pruneIrrelevantAnswers({
    ...insideTourist,
    tour_location: 'outside',
  });
  assert.equal(switchedOutside.tour_location, 'outside');
  assert.equal(switchedOutside.tour_validity, undefined);
  assert.equal(switchedOutside.tour_previous_extensions, undefined);
  assert.equal(switchedOutside.tour_planned_duration, 'short_extension');

  // Switching purpose completely must drop all old pathway answers
  const switchedPurpose = pruneIrrelevantAnswers({
    ...insideTourist,
    purpose: 'retirement',
  });
  assert.deepEqual(switchedPurpose, { purpose: 'retirement' });

  // Active questions reflect conditional branching
  const outsideQuestions = getActiveQuestions(switchedOutside).map((q) => q.id);
  assert.ok(!outsideQuestions.includes('tour_validity'));
  assert.ok(!outsideQuestions.includes('tour_previous_extensions'));

  const summary = buildAnsweredSummary(switchedOutside);
  assert.ok(summary.every((s) => s.questionId !== 'tour_validity'));
});

test('privacy minimization: Visa Finder inquiry sanitizer strips answers unless answersShared is explicitly true', () => {
  const optedOut = sanitizeVisaFinderInquiryMetadata({
    inquirySource: 'visa_finder',
    sourcePage: '/visa-finder',
    selectedPurpose: 'retirement',
    selectedPurposeLabel: 'Retire in the Philippines',
    recommendedService: VISA_FINDER_SERVICES['srrv-retirement-visa'].officialName,
    alternativeServices: ['9A Tourist Visa Extension'],
    questionnaireVersion: VISA_FINDER_VERSION,
    answersShared: false,
    submittedAnswers: ['Age range: 50 years old or above'],
    assessmentFlags: [],
    recommendationRationale: 'Preliminary guidance',
    submissionTimestamp: '2026-12-01T10:00:00.000Z',
  });
  assert.ok(optedOut !== null);
  assert.equal(optedOut.answersShared, false);
  assert.deepEqual(optedOut.submittedAnswers, []);

  const optedIn = sanitizeVisaFinderInquiryMetadata({
    inquirySource: 'visa_finder',
    sourcePage: '/visa-finder',
    selectedPurpose: 'retirement',
    selectedPurposeLabel: 'Retire in the Philippines',
    recommendedService: VISA_FINDER_SERVICES['srrv-retirement-visa'].officialName,
    alternativeServices: [],
    questionnaireVersion: VISA_FINDER_VERSION,
    answersShared: true,
    submittedAnswers: ['Age range: 50 years old or above'],
    assessmentFlags: [],
    recommendationRationale: 'Preliminary guidance',
    submissionTimestamp: '2026-12-01T10:00:00.000Z',
  });
  assert.ok(optedIn !== null);
  assert.equal(optedIn.answersShared, true);
  assert.deepEqual(optedIn.submittedAnswers, ['Age range: 50 years old or above']);

  // Invalid inquirySource must return null
  assert.equal(
    sanitizeVisaFinderInquiryMetadata({ inquirySource: 'spoofed' }),
    null
  );
});

test('analytics sanitization strips PII/answers and deduplicates conversion events per referenceId', () => {
  const clean = sanitizeAnalyticsPayload({
    page_path: '/visa-finder',
    purpose_category: 'retirement',
    service_slug: 'srrv-retirement-visa',
    fullName: 'Jane Doe',
    email: 'jane@example.com',
    nationality: 'United Kingdom',
    answers: '50_plus',
  });

  assert.deepEqual(clean, {
    page_path: '/visa-finder',
    purpose_category: 'retirement',
    service_slug: 'srrv-retirement-visa',
  });
  assert.equal('fullName' in clean, false);
  assert.equal('email' in clean, false);
  assert.equal('nationality' in clean, false);
  assert.equal('answers' in clean, false);

  _resetAnalyticsConversionCache();
  assert.equal(trackVisaFinderInquiryConversion('EXP-123456', { purpose_category: 'retirement' }), true);
  assert.equal(trackVisaFinderInquiryConversion('EXP-123456', { purpose_category: 'retirement' }), false);
  assert.equal(trackVisaFinderInquiryConversion('EXP-654321', { purpose_category: 'marriage' }), true);
});

test('SEO metadata and sitemap include /visa-finder with unique title, description, canonical, and disclaimer text', () => {
  assert.ok(PUBLIC_SITEMAP_PATHS.includes('/visa-finder'));

  const seo = getRouteSeoMetadata('/visa-finder', 'https://www.expathph.com');
  assert.equal(
    seo.title,
    'Philippine Visa Finder – Find Your Visa Options | Expath Philippines'
  );
  assert.match(seo.description, /Explore Philippine visa and immigration options/i);
  assert.equal(seo.canonicalPath, '/visa-finder');
  assert.ok(seo.jsonLd.some((d) => d['@type'] === 'WebApplication'));
  assert.ok(seo.jsonLd.some((d) => d['@type'] === 'BreadcrumbList'));

  assert.match(
    VISA_FINDER_DISCLAIMER,
    /does not constitute an official determination of eligibility or guarantee visa approval/i
  );

  // Every pathway has 3-6 questions
  for (const pathway of VISA_FINDER_PURPOSE_OPTIONS) {
    const qs = VISA_FINDER_QUESTIONS[pathway.id];
    assert.ok(qs.length >= 3 && qs.length <= 6, `Pathway ${pathway.id} has ${qs.length} questions`);
  }
});
