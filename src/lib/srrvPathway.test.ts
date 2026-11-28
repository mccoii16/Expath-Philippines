import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateChecklistProgress,
  evaluateSrrvPathway,
  filterSrrvFaqs,
  SRRV_PATHWAY_DISCLAIMER,
  type SrrvEditorialFaqItem,
} from './srrvPathway';

test('evaluateSrrvPathway routes under-40 applicants to consultation instead of fabricating eligibility', () => {
  const rec = evaluateSrrvPathway({
    ageBand: 'under40',
    hasPension: 'no',
    courtesyProfile: 'none',
    dependents: '0',
  });
  assert.equal(rec.status, 'consult_required');
  assert.equal(rec.programTabId, 'compare');
  assert.match(rec.headline, /age 40/i);
  assert.equal(rec.disclaimer, SRRV_PATHWAY_DISCLAIMER);
});

test('evaluateSrrvPathway matches SRRV Classic 50+ with and without pension accurately', () => {
  const withPension = evaluateSrrvPathway({
    ageBand: '50plus',
    hasPension: 'yes',
    courtesyProfile: 'none',
    dependents: '1-2',
  });
  assert.equal(withPension.status, 'matched');
  assert.equal(withPension.programTabId, 'classic-50');
  assert.match(withPension.depositSummary, /USD 15,000/);
  assert.match(withPension.dependentNote, /up to two eligible dependents/i);

  const withoutPension = evaluateSrrvPathway({
    ageBand: '50plus',
    hasPension: 'no',
    courtesyProfile: 'none',
    dependents: '3plus',
  });
  assert.equal(withoutPension.status, 'matched');
  assert.equal(withoutPension.programTabId, 'classic-50');
  assert.match(withoutPension.depositSummary, /USD 30,000/);
  assert.match(withoutPension.dependentNote, /USD 15,000/);
});

test('evaluateSrrvPathway matches SRRV Classic 40-49 tiers accurately', () => {
  const withPension = evaluateSrrvPathway({
    ageBand: '40-49',
    hasPension: 'yes',
    courtesyProfile: 'none',
    dependents: '0',
  });
  assert.equal(withPension.status, 'matched');
  assert.equal(withPension.programTabId, 'classic-40');
  assert.match(withPension.depositSummary, /USD 25,000/);

  const noPension = evaluateSrrvPathway({
    ageBand: '40-49',
    hasPension: 'no',
    courtesyProfile: 'none',
    dependents: '0',
  });
  assert.equal(noPension.status, 'matched');
  assert.equal(noPension.programTabId, 'classic-40');
  assert.match(noPension.depositSummary, /USD 50,000/);
});

test('evaluateSrrvPathway prioritizes SRRV Courtesy for former Filipinos and flags 40-49 military pension rule', () => {
  const formerFilipino = evaluateSrrvPathway({
    ageBand: '40-49',
    hasPension: 'no',
    courtesyProfile: 'former_filipino',
    dependents: '1-2',
  });
  assert.equal(formerFilipino.status, 'matched');
  assert.equal(formerFilipino.programTabId, 'courtesy');
  assert.match(formerFilipino.depositSummary, /USD 1,500/);

  const military40NoPension = evaluateSrrvPathway({
    ageBand: '40-49',
    hasPension: 'no',
    courtesyProfile: 'retired_military',
    dependents: '0',
  });
  assert.equal(military40NoPension.status, 'consult_required');
  assert.equal(military40NoPension.programTabId, 'courtesy');
  assert.ok(
    military40NoPension.caveats.some((c) => c.includes('USD 1,000')),
    'Expected military 40-49 pension caveat'
  );
});

test('evaluateSrrvPathway returns consult_required when pension eligibility is unsure', () => {
  const unsure = evaluateSrrvPathway({
    ageBand: '50plus',
    hasPension: 'unsure',
    courtesyProfile: 'none',
    dependents: '0',
  });
  assert.equal(unsure.status, 'consult_required');
  assert.match(unsure.depositSummary, /USD 15,000/);
  assert.match(unsure.depositSummary, /USD 30,000/);
});

test('calculateChecklistProgress computes accurate counts and handles empty lists', () => {
  assert.deepEqual(calculateChecklistProgress(new Set(), []), {
    completed: 0,
    total: 0,
    percent: 0,
  });

  const progress = calculateChecklistProgress(
    new Set(['a', 'c', 'ignored']),
    ['a', 'b', 'c', 'd']
  );
  assert.deepEqual(progress, { completed: 2, total: 4, percent: 50 });
});

test('filterSrrvFaqs filters accurately by topic and preserves all items on all', () => {
  const sample: SrrvEditorialFaqItem[] = [
    {
      id: '1',
      topic: 'eligibility',
      topicLabel: 'Eligibility',
      question: 'Q1',
      answer: 'A1',
    },
    {
      id: '2',
      topic: 'costs',
      topicLabel: 'Deposits & Fees',
      question: 'Q2',
      answer: 'A2',
    },
  ];
  assert.equal(filterSrrvFaqs(sample, 'all').length, 2);
  assert.equal(filterSrrvFaqs(sample, 'costs').length, 1);
  assert.equal(filterSrrvFaqs(sample, 'costs')[0].id, '2');
});
