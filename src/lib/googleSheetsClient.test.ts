import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildModernWorkbookDesignRequests,
  buildWorkbookValues,
  extractSpreadsheetId,
  INQUIRY_HEADERS,
  sanitizeSheetCell,
} from './googleSheetsClient';
import {
  buildServerInquiryRow,
  getServerAutoSyncStatus,
  isAllowedAppsScriptUrl,
} from './googleSheetsServerSync';
import type { FollowUpRecord, InquiryRecord, LeadRecord } from './crmTypes';

test('extractSpreadsheetId parses full Google Sheets URLs and raw IDs accurately', () => {
  assert.equal(
    extractSpreadsheetId(
      'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit#gid=0'
    ),
    '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'
  );
  assert.equal(
    extractSpreadsheetId('1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'),
    '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms'
  );
  assert.equal(extractSpreadsheetId('not-a-valid-id'), null);
  assert.equal(extractSpreadsheetId(''), null);
});

test('sanitizeSheetCell neutralizes leading spreadsheet formula characters', () => {
  assert.equal(sanitizeSheetCell('=HYPERLINK("http://evil")'), '\'=HYPERLINK("http://evil")');
  assert.equal(sanitizeSheetCell('+639463412863'), '\'+639463412863');
  assert.equal(sanitizeSheetCell('-1+1'), '\'-1+1');
  assert.equal(sanitizeSheetCell('@SUM(A1:A10)'), '\'@SUM(A1:A10)');
  assert.equal(sanitizeSheetCell('  Maria Santos  '), 'Maria Santos');
});

test('buildWorkbookValues formats inquiries with PII redaction toggle and live Dashboard formulas', () => {
  const inquiries: InquiryRecord[] = [
    {
      id: 'inq_1',
      referenceId: 'EXP-1001',
      fullName: 'John Smith',
      email: 'john@example.com',
      phone: '+63 917 555 0101',
      nationality: 'United Kingdom',
      service: 'SRRV Retirement Visa',
      currentLocation: 'Cebu City',
      message: '=IMPORTXML("https://bad.site","//a") Need SRRV help',
      consent: true,
      status: 'new',
      assignedTo: '',
      assignedToName: '',
      convertedLeadId: '',
      leadSource: 'Google Organic',
      submissionPage: '/services/srrv-retirement-visa',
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
  ];
  const leads: LeadRecord[] = [];
  const followUps: FollowUpRecord[] = [];

  const redacted = buildWorkbookValues({
    inquiries,
    leads,
    followUps,
    includeSensitiveFields: false,
    syncedAtDisplay: 'Nov 27, 2026, 02:45 AM',
  });

  // Row 3 is headers, Row 4 is first entry
  assert.equal(redacted.inquiryRows[2][0], 'Reference ID');
  assert.equal(redacted.inquiryRows[3][0], 'EXP-1001');
  assert.equal(redacted.inquiryRows[3][3], '[Redacted]');
  assert.equal(redacted.inquiryRows[3][4], '[Redacted]');
  assert.ok(redacted.inquiryRows[3][8].startsWith("'=IMPORTXML"));
  assert.equal(redacted.dashboardRows[4][0], '=IFERROR(COUNTA(Inquiries!A4:A),0)');

  const full = buildWorkbookValues({
    inquiries,
    leads,
    followUps,
    includeSensitiveFields: true,
    syncedAtDisplay: 'Nov 27, 2026, 02:45 AM',
  });
  assert.equal(full.inquiryRows[3][3], 'john@example.com');
  assert.equal(full.inquiryRows[3][4], "'+63 917 555 0101");
});

test('buildModernWorkbookDesignRequests passes strict Google Sheets API v4 schema & freeze/merge invariants', () => {
  const requests = buildModernWorkbookDesignRequests({
    sheetIds: {
      Dashboard: 0,
      Inquiries: 10,
      Leads: 20,
      'Follow-ups': 30,
    },
    counts: { inquiries: 12, leads: 5, followUps: 3 },
    existingSheets: {
      Inquiries: { rowCount: 10, columnCount: 2, conditionalFormatRuleCount: 6 },
    },
  });

  assert.ok(requests.length > 40);
  const hasFilter = requests.some((r) => 'setBasicFilter' in r);
  const hasConditionalRules = requests.filter((r) => 'addConditionalFormatRule' in r).length;
  const hasDeleteOldRules = requests.filter((r) => 'deleteConditionalFormatRule' in r).length;

  assert.equal(hasFilter, true);
  assert.ok(hasConditionalRules >= 15);
  assert.equal(hasDeleteOldRules, 6);

  const ALLOWED_CONDITIONAL_FORMAT_KEYS = new Set([
    'backgroundColor',
    'backgroundColorStyle',
    'textFormat',
  ]);
  const ALLOWED_CONDITIONAL_TEXT_FORMAT_KEYS = new Set([
    'bold',
    'italic',
    'strikethrough',
    'foregroundColor',
    'foregroundColorStyle',
  ]);

  type GridRange = {
    sheetId: number;
    startRowIndex: number;
    endRowIndex: number;
    startColumnIndex: number;
    endColumnIndex: number;
  };

  const sheetState = new Map<
    number,
    { frozenRows: number; frozenCols: number; rows: number; cols: number; merges: GridRange[] }
  >();

  for (let i = 0; i < requests.length; i++) {
    const req = requests[i];

    if ('updateSheetProperties' in req) {
      const props = (req as {
        updateSheetProperties: {
          properties: {
            sheetId: number;
            gridProperties?: {
              frozenRowCount?: number;
              frozenColumnCount?: number;
              rowCount?: number;
              columnCount?: number;
            };
          };
          fields: string;
        };
      }).updateSheetProperties;
      assert.ok(props.fields.length > 0, `requests[${i}] missing fields mask`);
      const prev = sheetState.get(props.properties.sheetId) ?? {
        frozenRows: 0,
        frozenCols: 0,
        rows: 1000,
        cols: 26,
        merges: [],
      };
      const next = {
        frozenRows: props.properties.gridProperties?.frozenRowCount ?? prev.frozenRows,
        frozenCols: props.properties.gridProperties?.frozenColumnCount ?? prev.frozenCols,
        rows: props.properties.gridProperties?.rowCount ?? prev.rows,
        cols: props.properties.gridProperties?.columnCount ?? prev.cols,
        merges: prev.merges,
      };
      // Freezing rows/cols after merges must not bisect any active merged cell
      for (const m of next.merges) {
        assert.equal(
          next.frozenCols > 0 && m.startColumnIndex < next.frozenCols && m.endColumnIndex > next.frozenCols,
          false,
          `requests[${i}] freeze columns bisects an existing merge on sheet ${m.sheetId}`
        );
        assert.equal(
          next.frozenRows > 0 && m.startRowIndex < next.frozenRows && m.endRowIndex > next.frozenRows,
          false,
          `requests[${i}] freeze rows bisects an existing merge on sheet ${m.sheetId}`
        );
      }
      sheetState.set(props.properties.sheetId, next);
    }

    if ('unmergeCells' in req) {
      const range = (req as { unmergeCells: { range: GridRange } }).unmergeCells.range;
      const state = sheetState.get(range.sheetId);
      assert.ok(state, `requests[${i}] unmergeCells missing sheet state`);
      assert.ok(range.endRowIndex <= state.rows, `requests[${i}] unmergeCells row out of bounds`);
      assert.ok(range.endColumnIndex <= state.cols, `requests[${i}] unmergeCells col out of bounds`);
      state.merges = [];
    }

    if ('mergeCells' in req) {
      const range = (req as { mergeCells: { range: GridRange } }).mergeCells.range;
      const state = sheetState.get(range.sheetId);
      assert.ok(state, `requests[${i}] mergeCells missing sheet state`);
      assert.equal(
        state.frozenCols > 0 && range.startColumnIndex < state.frozenCols && range.endColumnIndex > state.frozenCols,
        false,
        `requests[${i}] mergeCells crosses frozen columns on sheet ${range.sheetId}`
      );
      assert.equal(
        state.frozenRows > 0 && range.startRowIndex < state.frozenRows && range.endRowIndex > state.frozenRows,
        false,
        `requests[${i}] mergeCells crosses frozen rows on sheet ${range.sheetId}`
      );
      assert.ok(range.endRowIndex <= state.rows, `requests[${i}] mergeCells row out of bounds`);
      assert.ok(range.endColumnIndex <= state.cols, `requests[${i}] mergeCells col out of bounds`);
      state.merges.push(range);
    }

    if ('repeatCell' in req) {
      const rc = (req as { repeatCell: { range: GridRange; fields: string } }).repeatCell;
      const state = sheetState.get(rc.range.sheetId);
      assert.ok(state, `requests[${i}] repeatCell missing sheet state`);
      assert.ok(rc.fields.length > 0, `requests[${i}] repeatCell missing fields`);
      assert.ok(rc.range.startRowIndex < rc.range.endRowIndex, `requests[${i}] repeatCell empty row range`);
      assert.ok(rc.range.startColumnIndex < rc.range.endColumnIndex, `requests[${i}] repeatCell empty col range`);
      assert.ok(rc.range.endRowIndex <= state.rows, `requests[${i}] repeatCell row out of bounds`);
      assert.ok(rc.range.endColumnIndex <= state.cols, `requests[${i}] repeatCell col out of bounds`);
    }

    if ('updateDimensionProperties' in req) {
      const udp = (req as {
        updateDimensionProperties: {
          range: { sheetId: number; dimension: 'ROWS' | 'COLUMNS'; startIndex: number; endIndex: number };
          properties: { pixelSize: number };
          fields: string;
        };
      }).updateDimensionProperties;
      const state = sheetState.get(udp.range.sheetId);
      assert.ok(state, `requests[${i}] updateDimensionProperties missing sheet state`);
      assert.ok(udp.properties.pixelSize > 0, `requests[${i}] pixelSize must be > 0`);
      if (udp.range.dimension === 'ROWS') {
        assert.ok(udp.range.endIndex <= state.rows, `requests[${i}] row dimension out of bounds`);
      } else {
        assert.ok(udp.range.endIndex <= state.cols, `requests[${i}] column dimension out of bounds`);
      }
    }

    if ('setBasicFilter' in req) {
      const range = (req as { setBasicFilter: { filter: { range: GridRange } } }).setBasicFilter.filter.range;
      const state = sheetState.get(range.sheetId);
      assert.ok(state, `requests[${i}] setBasicFilter missing sheet state`);
      assert.ok(range.endRowIndex <= state.rows, `requests[${i}] setBasicFilter row out of bounds`);
      assert.ok(range.endColumnIndex <= state.cols, `requests[${i}] setBasicFilter col out of bounds`);
    }

    if ('addConditionalFormatRule' in req) {
      const rule = (req as {
        addConditionalFormatRule: {
          rule: {
            ranges: GridRange[];
            booleanRule: {
              format: Record<string, unknown>;
            };
          };
        };
      }).addConditionalFormatRule.rule;
      for (const r of rule.ranges) {
        const state = sheetState.get(r.sheetId);
        assert.ok(state, `requests[${i}] conditional rule missing sheet state`);
        assert.ok(r.endRowIndex <= state.rows, `requests[${i}] conditional rule row out of bounds`);
        assert.ok(r.endColumnIndex <= state.cols, `requests[${i}] conditional rule col out of bounds`);
      }
      for (const key of Object.keys(rule.booleanRule.format)) {
        assert.ok(
          ALLOWED_CONDITIONAL_FORMAT_KEYS.has(key),
          `requests[${i}] ConditionalFormatRule.format contains unsupported key "${key}"`
        );
      }
      const tf = rule.booleanRule.format.textFormat as Record<string, unknown> | undefined;
      if (tf) {
        for (const tfKey of Object.keys(tf)) {
          assert.ok(
            ALLOWED_CONDITIONAL_TEXT_FORMAT_KEYS.has(tfKey),
            `requests[${i}] ConditionalFormatRule.format.textFormat contains unsupported key "${tfKey}"`
          );
        }
      }
    }
  }
});

test('isAllowedAppsScriptUrl enforces strict HTTPS Google Apps Script allowlist (SSRF safeguard)', () => {
  assert.equal(
    isAllowedAppsScriptUrl('https://script.google.com/macros/s/AKfycb12345/exec'),
    true
  );
  assert.equal(
    isAllowedAppsScriptUrl('https://script.googleusercontent.com/macros/echo?user_content_key=abc'),
    true
  );
  assert.equal(isAllowedAppsScriptUrl('http://script.google.com/macros/s/abc/exec'), false);
  assert.equal(isAllowedAppsScriptUrl('http://127.0.0.1:3000/api/consultations'), false);
  assert.equal(isAllowedAppsScriptUrl('http://169.254.169.254/latest/meta-data/'), false);
  assert.equal(isAllowedAppsScriptUrl('https://evil.example.com/macros/s/abc/exec'), false);
  assert.equal(isAllowedAppsScriptUrl('https://script.google.com/home'), false);
});

test('buildServerInquiryRow matches all 14 INQUIRY_HEADERS columns and sanitizes formula cells', () => {
  const row = buildServerInquiryRow(
    {
      referenceId: 'EXP-2026AB',
      receivedAt: '2026-11-27T08:00:00.000Z',
      fullName: 'Jane Doe',
      email: 'jane@example.com',
      phone: '+63 917 000 1234',
      nationality: 'Canada',
      currentLocation: 'Cebu',
      service: 'SRRV Retirement Visa',
      message: '=SUM(A1:A5) interested in SRRV',
      leadSource: 'Google Organic',
      submissionPage: '/services/srrv-retirement-visa',
    },
    true
  );
  assert.equal(row.length, INQUIRY_HEADERS.length);
  assert.equal(row[0], 'EXP-2026AB');
  assert.equal(row[3], 'jane@example.com');
  assert.equal(row[4], "'+63 917 000 1234");
  assert.equal(row[8], "'=SUM(A1:A5) interested in SRRV");
  assert.equal(row[9], 'new');
  assert.equal(row[11], 'Google Organic');

  const redactedRow = buildServerInquiryRow(
    {
      referenceId: 'EXP-2026AC',
      receivedAt: '2026-11-27T08:00:00.000Z',
      fullName: 'Jane Doe',
      email: 'jane@example.com',
      phone: '+63 917 000 1234',
      nationality: 'Canada',
      currentLocation: 'Cebu',
      service: 'SRRV Retirement Visa',
      message: 'Hello',
    },
    false
  );
  assert.equal(redactedRow[3], '[Redacted]');
  assert.equal(redactedRow[4], '[Redacted]');
});

test('getServerAutoSyncStatus detects service_account, apps_script, and none cleanly', () => {
  assert.deepEqual(getServerAutoSyncStatus({}), { configured: false, method: 'none' });
  assert.deepEqual(
    getServerAutoSyncStatus({
      GOOGLE_SHEETS_WEBHOOK_URL: 'https://script.google.com/macros/s/AKfycb123/exec',
    }),
    { configured: true, method: 'apps_script' }
  );
  assert.deepEqual(
    getServerAutoSyncStatus({
      GOOGLE_SHEETS_SPREADSHEET_ID: '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms',
      GOOGLE_SERVICE_ACCOUNT_EMAIL: 'sync@expath.iam.gserviceaccount.com',
      GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: '-----BEGIN PRIVATE KEY-----\\nabc\\n-----END PRIVATE KEY-----',
    }),
    { configured: true, method: 'service_account' }
  );
});
