import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canModifyUserAccount,
  getRolePermissions,
  isProtectedSuperAdminEmail,
} from './crmPermissions';
import { buildCsvDocument, escapeCsvCell } from './crmCsv';
import { deriveLeadSource, parseAttributionFromUrl } from './attribution';
import {
  classifyFollowUp,
  computeDashboardKpis,
  computePeriodDelta,
  resolveDateBounds,
} from './crmAnalytics';
import { emailToKey, generateEntityId, INITIAL_SUPER_ADMIN_EMAIL } from './crmTypes';
import { mapInquiryToSheetRow } from './googleSheetsPrep';

test('RBAC permissions strictly separate super_admin, admin, and staff', () => {
  const superPerms = getRolePermissions('super_admin');
  const adminPerms = getRolePermissions('admin');
  const staffPerms = getRolePermissions('staff');

  assert.equal(superPerms.canManageUsers, true);
  assert.equal(superPerms.canManageIntegrations, true);
  assert.equal(superPerms.canDeleteRecords, true);

  assert.equal(adminPerms.canManageUsers, false);
  assert.equal(adminPerms.canPublishTestimonials, true);
  assert.equal(adminPerms.canExportBulkData, true);
  assert.equal(adminPerms.canDeleteRecords, false);

  assert.equal(staffPerms.canPublishTestimonials, false);
  assert.equal(staffPerms.canDeleteTestimonials, false);
  assert.equal(staffPerms.canExportBulkData, false);
  assert.equal(staffPerms.canManageIntegrations, false);
});

test('Initial super administrator account cannot be demoted or deactivated', () => {
  assert.equal(isProtectedSuperAdminEmail('MARTILIGANDO@GMAIL.COM'), true);
  assert.equal(
    canModifyUserAccount('super_admin', INITIAL_SUPER_ADMIN_EMAIL, 'admin', 'active').allowed,
    false
  );
  assert.equal(
    canModifyUserAccount('super_admin', INITIAL_SUPER_ADMIN_EMAIL, 'super_admin', 'inactive')
      .allowed,
    false
  );
  assert.equal(
    canModifyUserAccount('admin', 'staff@expathph.com', 'staff', 'active').allowed,
    false
  );
  assert.equal(
    canModifyUserAccount('super_admin', 'staff@expathph.com', 'admin', 'active').allowed,
    true
  );
});

test('emailToKey and generateEntityId produce valid Firestore document IDs', () => {
  const idRegex = /^[a-zA-Z0-9_-]+$/;
  const key = emailToKey('MartiLigando@gmail.com');
  assert.equal(key, 'martiligando_gmail_com');
  assert.match(key, idRegex);

  const generated = generateEntityId('inq');
  assert.match(generated, idRegex);
  assert.ok(generated.startsWith('inq_'));
});

test('CSV export neutralizes spreadsheet formula injection and escapes quotes/newlines', () => {
  assert.equal(escapeCsvCell('=HYPERLINK("http://evil")'), `"'=HYPERLINK(""http://evil"")"`);
  assert.equal(escapeCsvCell('+1+1'), `'+1+1`);
  assert.equal(escapeCsvCell('-2+3'), `'-2+3`);
  assert.equal(escapeCsvCell('@SUM(A1:A2)'), `'@SUM(A1:A2)`);
  assert.equal(escapeCsvCell('Cebu, Philippines'), '"Cebu, Philippines"');

  const csv = buildCsvDocument(['Name', 'Note'], [['=CMD()', 'Line 1\nLine 2']]);
  assert.ok(csv.includes("'=CMD()"));
  assert.ok(csv.includes('"Line 1\nLine 2"'));
});

test('Attribution parser extracts UTM parameters and classifies lead sources', () => {
  const paid = parseAttributionFromUrl(
    '?utm_source=google&utm_medium=cpc&utm_campaign=srrv_cebu',
    '/services/srrv-retirement-visa',
    'https://www.google.com/'
  );
  assert.equal(paid.leadSource, 'Google Ads');
  assert.equal(paid.utmCampaign, 'srrv_cebu');
  assert.equal(paid.landingPage, '/services/srrv-retirement-visa');

  assert.equal(
    deriveLeadSource({ referringUrl: 'https://www.facebook.com/groups/expats' }),
    'Facebook / Meta'
  );
  assert.equal(deriveLeadSource({ referringUrl: '' }), 'Direct Website');
});

test('Follow-up classifier respects Asia/Manila dates and buckets overdue vs today vs upcoming', () => {
  const now = new Date('2026-11-26T04:00:00.000Z'); // 12:00 PM Asia/Manila
  assert.equal(
    classifyFollowUp({ status: 'pending', dueAt: '2026-11-26T02:00:00.000Z' }, now, 'Asia/Manila'),
    'overdue'
  );
  assert.equal(
    classifyFollowUp({ status: 'pending', dueAt: '2026-11-26T08:00:00.000Z' }, now, 'Asia/Manila'),
    'today'
  );
  assert.equal(
    classifyFollowUp({ status: 'pending', dueAt: '2026-11-28T03:00:00.000Z' }, now, 'Asia/Manila'),
    'upcoming'
  );
  assert.equal(
    classifyFollowUp({ status: 'completed', dueAt: '2026-11-20T03:00:00.000Z' }, now, 'Asia/Manila'),
    'completed'
  );
});

test('Dashboard KPIs compute real counts and period deltas with zero fabrication', () => {
  const now = new Date('2026-11-26T12:00:00.000Z');
  const bounds = resolveDateBounds('last_7_days', now);
  const kpis = computeDashboardKpis({
    inquiries: [],
    leads: [],
    followUps: [],
    testimonials: [],
    bounds,
    now,
  });

  assert.equal(kpis.totalInquiries, 0);
  assert.equal(kpis.activeLeads, 0);
  assert.equal(kpis.conversionRate, 0);
  assert.equal(kpis.publishedTestimonials, 0);
  assert.equal(computePeriodDelta(10, 5), 100);
  assert.equal(computePeriodDelta(5, 0), null);
});

test('Google Sheets mapper redacts PII when includeSensitiveFields is false', () => {
  const row = mapInquiryToSheetRow(
    {
      id: 'inq_1',
      referenceId: 'EXP-123456',
      fullName: 'Jane Doe',
      email: 'jane@example.com',
      phone: '+63 917 000 0000',
      nationality: 'UK',
      service: 'SRRV Retirement Visa',
      currentLocation: 'Cebu',
      message: 'Retiring in Cebu soon',
      consent: true,
      status: 'new',
      assignedTo: '',
      assignedToName: '',
      convertedLeadId: '',
      leadSource: 'Direct Website',
      submissionPage: '/contact',
      landingPage: '/',
      referringUrl: '',
      utmSource: '',
      utmMedium: '',
      utmCampaign: '',
      utmContent: '',
      utmTerm: '',
      createdAt: null,
      updatedAt: null,
    },
    false
  );

  assert.equal(row.email, '[Redacted]');
  assert.equal(row.phone, '[Redacted]');
  assert.equal(row.inquiry_id, 'inq_1');
});
