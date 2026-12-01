import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Static verification suite for firestore.rules ensuring all Phase 0 Dirty Dozen
 * invariants and Eight Pillars structural guards remain intact.
 */
const rulesText = fs.readFileSync(path.resolve(process.cwd(), 'firestore.rules'), 'utf-8');

test('Dirty Dozen #1: Default-deny catch-all rule is declared first', () => {
  const catchAllIndex = rulesText.indexOf('match /{document=**}');
  const firstCollectionIndex = rulesText.indexOf('match /crmUsers/{userKey}');
  assert.ok(catchAllIndex > 0, 'Default-deny catch-all must exist');
  assert.ok(catchAllIndex < firstCollectionIndex, 'Catch-all must precede all collection rules');
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('Dirty Dozen #2: Email spoofing blocked by mandatory email_verified == true check', () => {
  assert.match(rulesText, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesText, /isBootstrappedSuperAdmin\(\)\s*\{\s*return isVerifiedAuth\(\)/);
});

test('Dirty Dozen #3 & #4: CRM users cannot self-assign or escalate roles', () => {
  assert.match(rulesText, /incoming\(\)\.role == existing\(\)\.role/);
  assert.match(rulesText, /incoming\(\)\.status == existing\(\)\.status/);
});

test('Dirty Dozen #5: Initial super admin martiligando@gmail.com cannot be demoted, deactivated, or deleted', () => {
  assert.match(rulesText, /userKey != 'martiligando_gmail_com' \|\| \(incoming\(\)\.role == 'super_admin' && incoming\(\)\.status == 'active'\)/);
  assert.match(rulesText, /allow delete: if isSuperAdmin\(\)\s*&& isValidId\(userKey\)\s*&& userKey != 'martiligando_gmail_com'/);
});

test('Dirty Dozen #6 & #7: Public inquiry create enforces strict schema keys, status new, and ID regex', () => {
  assert.match(rulesText, /function isValidId\(id\)/);
  assert.match(rulesText, /incoming\(\)\.status == 'new'/);
  assert.match(rulesText, /incoming\(\)\.convertedLeadId == ''/);
  assert.match(rulesText, /isNonEmptyStr\(data\.message, 10, 3000\)/);
});

test('Dirty Dozen #8: Temporal integrity enforces server request.time on creates and updates', () => {
  assert.match(rulesText, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesText, /incoming\(\)\.updatedAt == request\.time/);
});

test('Dirty Dozen #9: Public testimonials split collection restricts writes to Admin/SuperAdmin', () => {
  const pubBlock = rulesText.slice(rulesText.indexOf('match /publicTestimonials/{testimonialId}'));
  assert.match(pubBlock, /allow create:[\s\S]*?isAdminOrSuper\(\)/);
  assert.match(pubBlock, /allow update:[\s\S]*?isAdminOrSuper\(\)/);
  assert.match(pubBlock, /allow delete: if isValidId\(testimonialId\) && isAdminOrSuper\(\);/);
});

test('Dirty Dozen #10 & #11: Relational parent existence and atomic conversion guards enforced', () => {
  assert.match(rulesText, /exists\(\/databases\/\$\(database\)\/documents\/leads\/\$\(incoming\(\)\.leadId\)\)/);
  assert.match(rulesText, /existsAfter\(\/databases\/\$\(database\)\/documents\/leads\/\$\(incoming\(\)\.convertedLeadId\)\)/);
  assert.match(rulesText, /get\(\/databases\/\$\(database\)\/documents\/inquiries\/\$\(incoming\(\)\.originalInquiryId\)\)\.data\.convertedLeadId == ''/);
});

test('Dirty Dozen #12: Activity logs are strictly immutable append-only', () => {
  const logBlock = rulesText.slice(
    rulesText.indexOf('match /activityLogs/{logId}'),
    rulesText.indexOf('match /notifications/{notificationId}')
  );
  assert.match(logBlock, /allow update: if false;/);
  assert.match(logBlock, /allow delete: if false;/);
});

test('Visa Finder optional inquiry metadata enforces strict keys, bounded lists, and answersShared privacy guard', () => {
  assert.match(rulesText, /function isValidVisaFinderMetadata\(vf\)/);
  assert.match(rulesText, /vf\.inquirySource == 'visa_finder'/);
  assert.match(rulesText, /vf\.submittedAnswers\.size\(\) <= 12/);
  assert.match(rulesText, /vf\.answersShared == true \|\| vf\.submittedAnswers\.size\(\) == 0/);
  assert.match(rulesText, /!\('visaFinder' in data\) \|\| isValidVisaFinderMetadata\(data\.visaFinder\)/);
});

