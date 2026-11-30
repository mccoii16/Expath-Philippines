import type { FollowUpRecord, InquiryRecord, LeadRecord } from './crmTypes.js';
import { toMillis } from './crmTypes.js';

export const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

export interface SpreadsheetTabInfo {
  sheetId: number;
  title: string;
  index: number;
  rowCount?: number;
  columnCount?: number;
  conditionalFormatRuleCount?: number;
}

export interface SpreadsheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheets: SpreadsheetTabInfo[];
}

export interface SheetSyncOptions {
  syncDashboard: boolean;
  syncInquiries: boolean;
  syncLeads: boolean;
  syncFollowUps: boolean;
  includeSensitiveFields: boolean;
}

export interface SheetSyncResult {
  spreadsheetId: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
  syncedAtIso: string;
  syncedAtDisplay: string;
  counts: {
    inquiries: number;
    leads: number;
    followUps: number;
  };
  tabsUpdated: string[];
}

const RGB = {
  navy: { red: 16 / 255, green: 28 / 255, blue: 52 / 255 }, // #101C34
  slateNavy: { red: 27 / 255, green: 43 / 255, blue: 75 / 255 }, // #1B2B4B
  gold: { red: 245 / 255, green: 196 / 255, blue: 0 / 255 }, // #F5C400
  offWhite: { red: 246 / 255, green: 245 / 255, blue: 240 / 255 }, // #F6F5F0
  white: { red: 1, green: 1, blue: 1 },
  zebra: { red: 248 / 255, green: 250 / 255, blue: 252 / 255 }, // #F8FAFC
  border: { red: 226 / 255, green: 232 / 255, blue: 240 / 255 }, // #E2E8F0
  ink: { red: 17 / 255, green: 24 / 255, blue: 39 / 255 }, // #111827
  muted: { red: 71 / 255, green: 85 / 255, blue: 105 / 255 }, // #475569
  // Soft status pill backgrounds + foregrounds
  amberBg: { red: 254 / 255, green: 243 / 255, blue: 199 / 255 },
  amberFg: { red: 146 / 255, green: 64 / 255, blue: 14 / 255 },
  blueBg: { red: 219 / 255, green: 234 / 255, blue: 254 / 255 },
  blueFg: { red: 30 / 255, green: 64 / 255, blue: 175 / 255 },
  indigoBg: { red: 224 / 255, green: 231 / 255, blue: 255 / 255 },
  indigoFg: { red: 55 / 255, green: 48 / 255, blue: 163 / 255 },
  emeraldBg: { red: 209 / 255, green: 250 / 255, blue: 229 / 255 },
  emeraldFg: { red: 6 / 255, green: 95 / 255, blue: 70 / 255 },
  roseBg: { red: 255 / 255, green: 228 / 255, blue: 230 / 255 },
  roseFg: { red: 159 / 255, green: 18 / 255, blue: 57 / 255 },
  slateBg: { red: 241 / 255, green: 245 / 255, blue: 249 / 255 },
  slateFg: { red: 51 / 255, green: 65 / 255, blue: 85 / 255 },
} as const;

export const INQUIRY_HEADERS = [
  'Reference ID',
  'Submitted (PHT)',
  'Full Name',
  'Email',
  'Phone / WhatsApp',
  'Nationality',
  'Current Location',
  'Service of Interest',
  'Inquiry Message',
  'Status',
  'Assigned Staff',
  'Lead Source',
  'Submission Page',
  'Inquiry ID',
] as const;

export const LEAD_HEADERS = [
  'Lead ID',
  'Created (PHT)',
  'Full Name',
  'Email',
  'Phone / WhatsApp',
  'Nationality',
  'Service of Interest',
  'Stage',
  'Priority',
  'Source',
  'Assigned Staff',
  'Consultation Date',
  'Next Follow-up',
  'Summary',
  'Original Inquiry ID',
] as const;

export const FOLLOW_UP_HEADERS = [
  'Follow-up ID',
  'Due Date',
  'Status',
  'Client / Lead Name',
  'Service',
  'Task Title',
  'Assigned Staff',
  'Notes',
  'Completed At',
  'Lead ID',
] as const;

const TRACKED_SERVICES = [
  'SRRV Retirement Visa',
  '13A Marriage Visa',
  '9G Working Visa',
  '9A Tourist Visa Extension',
  'Motion for Reconsideration',
  'Visa Downgrade',
  'ECC Exit Clearance',
] as const;

/**
 * Extracts a Google Spreadsheet ID from either a full Google Sheets URL
 * or a raw spreadsheet ID string.
 */
export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{20,120})/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }

  if (/^[a-zA-Z0-9-_]{20,120}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

/**
 * Neutralizes spreadsheet formula injection (OWASP CSV/Spreadsheet guidance)
 * on untrusted user-submitted strings.
 */
export function sanitizeSheetCell(value: unknown): string {
  const str = String(value ?? '').replace(/\r\n/g, '\n').trim();
  if (!str) return '';
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function formatManilaTimestamp(value: unknown): string {
  const ms =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value
      ? Date.parse(value)
      : toMillis(value as InquiryRecord['createdAt']);
  if (!ms || Number.isNaN(ms)) return '';
  try {
    return new Intl.DateTimeFormat('en-PH', {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toISOString();
  }
}

export interface BuiltWorkbookValues {
  dashboardRows: (string | number)[][];
  inquiryRows: string[][];
  leadRows: string[][];
  followUpRows: string[][];
}

export function buildWorkbookValues(params: {
  inquiries: InquiryRecord[];
  leads: LeadRecord[];
  followUps: FollowUpRecord[];
  includeSensitiveFields: boolean;
  syncedAtDisplay: string;
}): BuiltWorkbookValues {
  const { inquiries, leads, followUps, includeSensitiveFields, syncedAtDisplay } = params;

  const sortedInquiries = [...inquiries].sort(
    (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
  );
  const sortedLeads = [...leads].sort(
    (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
  );
  const sortedFollowUps = [...followUps].sort((a, b) =>
    (a.dueAt || '').localeCompare(b.dueAt || '')
  );

  // Inquiries tab: Row 1 banner, Row 2 summary strip, Row 3 headers, Row 4+ data
  const inquiryRows: string[][] = [
    ['EXPATH PHILIPPINES  ·  WEBSITE CONSULTATION INQUIRIES', '', '', '', '', '', '', '', '', '', '', '', '', `Last Synced: ${syncedAtDisplay} (PHT)`],
    ['LIVE OVERVIEW', 'Total Inquiries', `${sortedInquiries.length}`, 'New', `${sortedInquiries.filter((i) => i.status === 'new').length}`, 'Converted', `${sortedInquiries.filter((i) => i.status === 'converted_to_lead').length}`, 'Privacy Mode', includeSensitiveFields ? 'Full Contact Info' : 'PII Redacted', '', '', '', '', 'Source: Expath CRM'],
    [...INQUIRY_HEADERS],
    ...sortedInquiries.map((inq) => [
      sanitizeSheetCell(inq.referenceId || inq.id),
      formatManilaTimestamp(inq.createdAt),
      sanitizeSheetCell(inq.fullName),
      includeSensitiveFields ? sanitizeSheetCell(inq.email) : '[Redacted]',
      includeSensitiveFields ? sanitizeSheetCell(inq.phone) : '[Redacted]',
      sanitizeSheetCell(inq.nationality),
      sanitizeSheetCell(inq.currentLocation),
      sanitizeSheetCell(inq.service),
      sanitizeSheetCell(inq.message),
      sanitizeSheetCell(inq.status),
      sanitizeSheetCell(inq.assignedToName || inq.assignedTo || 'Unassigned'),
      sanitizeSheetCell(inq.leadSource || 'Website'),
      sanitizeSheetCell(inq.submissionPage || '/contact'),
      sanitizeSheetCell(inq.id),
    ]),
  ];

  // Leads tab
  const leadRows: string[][] = [
    ['EXPATH PHILIPPINES  ·  CONSULTANCY CRM PIPELINE', '', '', '', '', '', '', '', '', '', '', '', '', '', `Last Synced: ${syncedAtDisplay} (PHT)`],
    ['PIPELINE SNAPSHOT', 'Total Leads', `${sortedLeads.length}`, 'Active Pipeline', `${sortedLeads.filter((l) => l.stage !== 'converted' && l.stage !== 'lost').length}`, 'Converted', `${sortedLeads.filter((l) => l.stage === 'converted').length}`, 'Privacy Mode', includeSensitiveFields ? 'Full Contact Info' : 'PII Redacted', '', '', '', '', '', 'Source: Expath CRM'],
    [...LEAD_HEADERS],
    ...sortedLeads.map((lead) => [
      sanitizeSheetCell(lead.id),
      formatManilaTimestamp(lead.createdAt),
      sanitizeSheetCell(lead.fullName),
      includeSensitiveFields ? sanitizeSheetCell(lead.email) : '[Redacted]',
      includeSensitiveFields ? sanitizeSheetCell(lead.phone) : '[Redacted]',
      sanitizeSheetCell(lead.nationality),
      sanitizeSheetCell(lead.service),
      sanitizeSheetCell(lead.stage),
      sanitizeSheetCell(lead.priority),
      sanitizeSheetCell(lead.source || 'Website'),
      sanitizeSheetCell(lead.assignedToName || lead.assignedTo || 'Unassigned'),
      sanitizeSheetCell(lead.consultationDate),
      sanitizeSheetCell(lead.nextFollowUpAt),
      sanitizeSheetCell(lead.summary),
      sanitizeSheetCell(lead.originalInquiryId),
    ]),
  ];

  // Follow-ups tab
  const followUpRows: string[][] = [
    ['EXPATH PHILIPPINES  ·  CONSULTANT FOLLOW-UP SCHEDULE', '', '', '', '', '', '', '', '', `Last Synced: ${syncedAtDisplay} (PHT)`],
    ['TASK SNAPSHOT', 'Total Tasks', `${sortedFollowUps.length}`, 'Pending', `${sortedFollowUps.filter((f) => f.status === 'pending').length}`, 'Completed', `${sortedFollowUps.filter((f) => f.status === 'completed').length}`, '', '', 'Source: Expath CRM'],
    [...FOLLOW_UP_HEADERS],
    ...sortedFollowUps.map((fu) => [
      sanitizeSheetCell(fu.id),
      sanitizeSheetCell(fu.dueAt),
      sanitizeSheetCell(fu.status),
      sanitizeSheetCell(fu.leadName),
      sanitizeSheetCell(fu.service),
      sanitizeSheetCell(fu.title),
      sanitizeSheetCell(fu.assignedToName || fu.assignedTo || 'Unassigned'),
      sanitizeSheetCell(fu.notes),
      sanitizeSheetCell(fu.completedAt),
      sanitizeSheetCell(fu.leadId),
    ]),
  ];

  // Dashboard tab using live Google Sheets formulas referencing the data tabs
  const dashboardRows: (string | number)[][] = [
    ['EXPATH PHILIPPINES  ·  EXECUTIVE INQUIRY & CRM OVERVIEW', '', '', '', '', ''],
    [`Synced from Expath Management Portal  ·  ${syncedAtDisplay} (Asia/Manila)`, '', '', '', '', ''],
    ['', '', '', '', '', ''],
    ['TOTAL INQUIRIES', '', 'NEW INQUIRIES', '', 'CONVERTED CLIENTS', 'PENDING FOLLOW-UPS'],
    [
      '=IFERROR(COUNTA(Inquiries!A4:A),0)',
      '',
      '=IFERROR(COUNTIF(Inquiries!J4:J,"new"),0)',
      '',
      '=IFERROR(COUNTIF(Leads!H4:H,"converted"),0)',
      '=IFERROR(COUNTIF(\'Follow-ups\'!C4:C,"pending"),0)',
    ],
    ['All website consultation entries', '', 'Awaiting initial staff review', '', 'Closed won visa engagements', 'Scheduled consultant actions'],
    ['', '', '', '', '', ''],
    ['VISA SERVICE DEMAND BREAKDOWN', '', '', 'INQUIRIES', 'SHARE OF TOTAL', 'ACTIVE LEADS'],
    ...TRACKED_SERVICES.map((svc, idx) => {
      const rowNum = 9 + idx;
      return [
        svc,
        '',
        '',
        `=IFERROR(COUNTIF(Inquiries!H4:H,A${rowNum}),0)`,
        `=IFERROR(IF($A$5>0,D${rowNum}/$A$5,0),0)`,
        `=IFERROR(COUNTIF(Leads!G4:G,A${rowNum}),0)`,
      ];
    }),
    ['', '', '', '', '', ''],
    ['WORKBOOK GUIDE', '', '', '', '', ''],
    ['Inquiries Tab', 'All consultation form entries submitted on expathph.com, sorted newest first with automatic status color pills.', '', '', '', ''],
    ['Leads Tab', 'Qualified prospective clients tracked across consultancy pipeline stages with priority badges.', '', '', '', ''],
    ['Follow-ups Tab', 'Scheduled and completed consultant follow-up reminders linked to CRM leads.', '', '', '', ''],
  ];

  return {
    dashboardRows,
    inquiryRows,
    leadRows,
    followUpRows,
  };
}

function makeSolidBorder(color = RGB.border, style: 'SOLID' | 'SOLID_MEDIUM' = 'SOLID') {
  return { style, color };
}

function addExactTextPillRule(
  sheetId: number,
  colIndex: number,
  rowCount: number,
  text: string,
  backgroundColor: { red: number; green: number; blue: number },
  foregroundColor: { red: number; green: number; blue: number }
) {
  return {
    addConditionalFormatRule: {
      rule: {
        ranges: [
          {
            sheetId,
            startRowIndex: 3,
            endRowIndex: Math.max(rowCount + 50, 200),
            startColumnIndex: colIndex,
            endColumnIndex: colIndex + 1,
          },
        ],
        booleanRule: {
          condition: {
            type: 'TEXT_EQ',
            values: [{ userEnteredValue: text }],
          },
          format: {
            backgroundColor,
            textFormat: {
              foregroundColor,
              bold: true,
            },
          },
        },
      },
      index: 0,
    },
  };
}

function buildDataSheetStyleRequests(params: {
  sheetId: number;
  columnWidths: number[];
  frozenColumns: number;
  dataRowCount: number;
  wrapColumnIndices: number[];
  centerColumnIndices: number[];
  bannerMergeEndCol: number;
  existingRowCount?: number;
  existingColumnCount?: number;
  existingConditionalRuleCount?: number;
}) {
  const {
    sheetId,
    columnWidths,
    frozenColumns,
    dataRowCount,
    wrapColumnIndices,
    centerColumnIndices,
    bannerMergeEndCol,
    existingRowCount = 0,
    existingColumnCount = 0,
    existingConditionalRuleCount = 0,
  } = params;
  const colCount = columnWidths.length;
  const styledEndRow = Math.max(dataRowCount + 3, 25);
  const targetRowCount = Math.max(existingRowCount, styledEndRow + 50, 200);
  const targetColumnCount = Math.max(existingColumnCount, colCount, 16);

  // Google Sheets forbids merging across a frozen-column boundary.
  // Keep column freeze at 0 whenever a full-width top banner spans across columns.
  const safeFrozenColumns = bannerMergeEndCol > frozenColumns ? 0 : frozenColumns;

  const requests: Record<string, unknown>[] = [
    // Remove stale conditional formatting rules on re-sync so rules never stack up
    ...Array.from({ length: existingConditionalRuleCount }, () => ({
      deleteConditionalFormatRule: {
        sheetId,
        index: 0,
      },
    })),
    // Step A: Ensure grid bounds & temporarily clear freezes so unmerge/merge can never violate freeze lines
    {
      updateSheetProperties: {
        properties: {
          sheetId,
          gridProperties: {
            rowCount: targetRowCount,
            columnCount: targetColumnCount,
            frozenRowCount: 0,
            frozenColumnCount: 0,
            hideGridlines: false,
          },
          tabColorStyle: { rgbColor: RGB.navy },
        },
        fields:
          'gridProperties.rowCount,gridProperties.columnCount,gridProperties.frozenRowCount,gridProperties.frozenColumnCount,gridProperties.hideGridlines,tabColorStyle',
      },
    },
    // Step B: Unmerge any prior merges across header & table area cleanly
    {
      unmergeCells: {
        range: {
          sheetId,
          startRowIndex: 0,
          endRowIndex: styledEndRow,
          startColumnIndex: 0,
          endColumnIndex: colCount,
        },
      },
    },
    // Step C: Merge Row 1 title banner across main columns (leaving last column for timestamp)
    {
      mergeCells: {
        range: {
          sheetId,
          startRowIndex: 0,
          endRowIndex: 1,
          startColumnIndex: 0,
          endColumnIndex: bannerMergeEndCol,
        },
        mergeType: 'MERGE_ALL',
      },
    },
    // Step D: Freeze the 3 header rows (after unmerge/merge so no freeze conflict is possible)
    {
      updateSheetProperties: {
        properties: {
          sheetId,
          gridProperties: {
            frozenRowCount: 3,
            frozenColumnCount: safeFrozenColumns,
          },
        },
        fields: 'gridProperties.frozenRowCount,gridProperties.frozenColumnCount',
      },
    },
    // Row heights: Row 1 banner (48px), Row 2 summary (32px), Row 3 header (38px), Data rows (34px)
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'ROWS', startIndex: 0, endIndex: 1 },
        properties: { pixelSize: 48 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'ROWS', startIndex: 1, endIndex: 2 },
        properties: { pixelSize: 32 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'ROWS', startIndex: 2, endIndex: 3 },
        properties: { pixelSize: 38 },
        fields: 'pixelSize',
      },
    },
    {
      updateDimensionProperties: {
        range: { sheetId, dimension: 'ROWS', startIndex: 3, endIndex: styledEndRow },
        properties: { pixelSize: 36 },
        fields: 'pixelSize',
      },
    },
    // Row 1 Banner Style (Expath Deep Navy + Gold Bottom Accent Border)
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 0,
          endRowIndex: 1,
          startColumnIndex: 0,
          endColumnIndex: colCount,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: RGB.navy,
            textFormat: {
              foregroundColor: RGB.white,
              fontFamily: 'Inter',
              fontSize: 13,
              bold: true,
            },
            verticalAlignment: 'MIDDLE',
            padding: { top: 8, bottom: 8, left: 12, right: 12 },
            borders: {
              bottom: makeSolidBorder(RGB.gold, 'SOLID_MEDIUM'),
            },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,padding,borders)',
      },
    },
    // Row 1 right-aligned sync timestamp in soft gold
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 0,
          endRowIndex: 1,
          startColumnIndex: colCount - 1,
          endColumnIndex: colCount,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: RGB.navy,
            horizontalAlignment: 'RIGHT',
            verticalAlignment: 'MIDDLE',
            textFormat: {
              foregroundColor: RGB.gold,
              fontFamily: 'Inter',
              fontSize: 9,
              bold: true,
            },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,horizontalAlignment,verticalAlignment,textFormat)',
      },
    },
    // Row 2 Summary Strip Style (Warm Off-White)
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 1,
          endRowIndex: 2,
          startColumnIndex: 0,
          endColumnIndex: colCount,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: RGB.offWhite,
            textFormat: {
              foregroundColor: RGB.muted,
              fontFamily: 'Inter',
              fontSize: 9,
              bold: true,
            },
            verticalAlignment: 'MIDDLE',
            borders: {
              bottom: makeSolidBorder(RGB.border),
            },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,borders)',
      },
    },
    // Row 3 Column Headers (Slate Navy + Bold White)
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 2,
          endRowIndex: 3,
          startColumnIndex: 0,
          endColumnIndex: colCount,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: RGB.slateNavy,
            textFormat: {
              foregroundColor: RGB.white,
              fontFamily: 'Inter',
              fontSize: 10,
              bold: true,
            },
            verticalAlignment: 'MIDDLE',
            horizontalAlignment: 'LEFT',
            wrapStrategy: 'WRAP',
            padding: { top: 6, bottom: 6, left: 10, right: 10 },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,horizontalAlignment,wrapStrategy,padding)',
      },
    },
    // Data rows base typography & soft borders
    {
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 3,
          endRowIndex: styledEndRow,
          startColumnIndex: 0,
          endColumnIndex: colCount,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: RGB.white,
            textFormat: {
              foregroundColor: RGB.ink,
              fontFamily: 'Inter',
              fontSize: 10,
              bold: false,
            },
            verticalAlignment: 'MIDDLE',
            horizontalAlignment: 'LEFT',
            wrapStrategy: 'CLIP',
            padding: { top: 5, bottom: 5, left: 10, right: 10 },
            borders: {
              bottom: makeSolidBorder(RGB.border),
              right: makeSolidBorder(RGB.border),
            },
          },
        },
        fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,horizontalAlignment,wrapStrategy,padding,borders)',
      },
    },
    // Basic Filter on Row 3..N so staff can filter by service, status, or staff immediately
    {
      setBasicFilter: {
        filter: {
          range: {
            sheetId,
            startRowIndex: 2,
            endRowIndex: styledEndRow,
            startColumnIndex: 0,
            endColumnIndex: colCount,
          },
        },
      },
    },
  ];

  // Alternating soft slate zebra rows (explicitly styled for clean reliability across re-syncs)
  for (let row = 4; row < styledEndRow; row += 2) {
    requests.push({
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: row,
          endRowIndex: row + 1,
          startColumnIndex: 0,
          endColumnIndex: colCount,
        },
        cell: {
          userEnteredFormat: {
            backgroundColor: RGB.zebra,
          },
        },
        fields: 'userEnteredFormat.backgroundColor',
      },
    });
  }

  // Custom crisp column widths
  columnWidths.forEach((px, idx) => {
    requests.push({
      updateDimensionProperties: {
        range: {
          sheetId,
          dimension: 'COLUMNS',
          startIndex: idx,
          endIndex: idx + 1,
        },
        properties: { pixelSize: px },
        fields: 'pixelSize',
      },
    });
  });

  // Wrap text on long columns (Message, Summary, Notes)
  for (const colIdx of wrapColumnIndices) {
    requests.push({
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 3,
          endRowIndex: styledEndRow,
          startColumnIndex: colIdx,
          endColumnIndex: colIdx + 1,
        },
        cell: {
          userEnteredFormat: {
            wrapStrategy: 'WRAP',
            verticalAlignment: 'TOP',
          },
        },
        fields: 'userEnteredFormat(wrapStrategy,verticalAlignment)',
      },
    });
  }

  // Center-align badge / reference columns
  for (const colIdx of centerColumnIndices) {
    requests.push({
      repeatCell: {
        range: {
          sheetId,
          startRowIndex: 3,
          endRowIndex: styledEndRow,
          startColumnIndex: colIdx,
          endColumnIndex: colIdx + 1,
        },
        cell: {
          userEnteredFormat: {
            horizontalAlignment: 'CENTER',
          },
        },
        fields: 'userEnteredFormat.horizontalAlignment',
      },
    });
  }

  return requests;
}

/**
 * Generates the complete Google Sheets v4 batchUpdate request array to design a
 * clean, modern Expath-branded workbook across Dashboard, Inquiries, Leads, and Follow-ups.
 */
export function buildModernWorkbookDesignRequests(params: {
  sheetIds: Partial<Record<'Dashboard' | 'Inquiries' | 'Leads' | 'Follow-ups', number>>;
  counts: { inquiries: number; leads: number; followUps: number };
  existingSheets?: Partial<
    Record<
      'Dashboard' | 'Inquiries' | 'Leads' | 'Follow-ups',
      { rowCount?: number; columnCount?: number; conditionalFormatRuleCount?: number }
    >
  >;
}): Record<string, unknown>[] {
  const { sheetIds, counts, existingSheets = {} } = params;
  const requests: Record<string, unknown>[] = [];

  // 1. Dashboard Tab Styling
  if (sheetIds.Dashboard !== undefined) {
    const sid = sheetIds.Dashboard;
    const dashExisting = existingSheets.Dashboard;
    requests.push(
      // Step A: Ensure grid bounds & temporarily clear freezes before unmerging/merging
      {
        updateSheetProperties: {
          properties: {
            sheetId: sid,
            gridProperties: {
              rowCount: Math.max(dashExisting?.rowCount ?? 0, 40),
              columnCount: Math.max(dashExisting?.columnCount ?? 0, 8),
              hideGridlines: true,
              frozenRowCount: 0,
              frozenColumnCount: 0,
            },
            tabColorStyle: { rgbColor: RGB.gold },
          },
          fields:
            'gridProperties.rowCount,gridProperties.columnCount,gridProperties.hideGridlines,gridProperties.frozenRowCount,gridProperties.frozenColumnCount,tabColorStyle',
        },
      },
      {
        unmergeCells: {
          range: { sheetId: sid, startRowIndex: 0, endRowIndex: 25, startColumnIndex: 0, endColumnIndex: 6 },
        },
      },
      // Merge title & subtitle banners
      {
        mergeCells: {
          range: { sheetId: sid, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: 6 },
          mergeType: 'MERGE_ALL',
        },
      },
      {
        mergeCells: {
          range: { sheetId: sid, startRowIndex: 1, endRowIndex: 2, startColumnIndex: 0, endColumnIndex: 6 },
          mergeType: 'MERGE_ALL',
        },
      },
      // Merge KPI cards (A:B, C:D, E, F) across rows 4-6
      ...[3, 4, 5].flatMap((row) => [
        {
          mergeCells: {
            range: { sheetId: sid, startRowIndex: row, endRowIndex: row + 1, startColumnIndex: 0, endColumnIndex: 2 },
            mergeType: 'MERGE_ALL',
          },
        },
        {
          mergeCells: {
            range: { sheetId: sid, startRowIndex: row, endRowIndex: row + 1, startColumnIndex: 2, endColumnIndex: 4 },
            mergeType: 'MERGE_ALL',
          },
        },
      ]),
      // Merge Service Breakdown label column A:C (rows 8..15)
      ...Array.from({ length: TRACKED_SERVICES.length + 1 }, (_, i) => ({
        mergeCells: {
          range: { sheetId: sid, startRowIndex: 7 + i, endRowIndex: 8 + i, startColumnIndex: 0, endColumnIndex: 3 },
          mergeType: 'MERGE_ALL',
        },
      })),
      // Merge Workbook Guide rows
      {
        mergeCells: {
          range: { sheetId: sid, startRowIndex: 16, endRowIndex: 17, startColumnIndex: 0, endColumnIndex: 6 },
          mergeType: 'MERGE_ALL',
        },
      },
      ...[17, 18, 19].map((row) => ({
        mergeCells: {
          range: { sheetId: sid, startRowIndex: row, endRowIndex: row + 1, startColumnIndex: 1, endColumnIndex: 6 },
          mergeType: 'MERGE_ALL',
        },
      })),
      // Freeze the top 2 banner rows cleanly after merges are applied
      {
        updateSheetProperties: {
          properties: {
            sheetId: sid,
            gridProperties: {
              frozenRowCount: 2,
              frozenColumnCount: 0,
            },
          },
          fields: 'gridProperties.frozenRowCount,gridProperties.frozenColumnCount',
        },
      },
      // Column widths for Dashboard
      ...[170, 110, 170, 110, 190, 190].map((px, idx) => ({
        updateDimensionProperties: {
          range: { sheetId: sid, dimension: 'COLUMNS', startIndex: idx, endIndex: idx + 1 },
          properties: { pixelSize: px },
          fields: 'pixelSize',
        },
      })),
      // Row heights
      {
        updateDimensionProperties: {
          range: { sheetId: sid, dimension: 'ROWS', startIndex: 0, endIndex: 1 },
          properties: { pixelSize: 52 },
          fields: 'pixelSize',
        },
      },
      {
        updateDimensionProperties: {
          range: { sheetId: sid, dimension: 'ROWS', startIndex: 1, endIndex: 2 },
          properties: { pixelSize: 30 },
          fields: 'pixelSize',
        },
      },
      {
        updateDimensionProperties: {
          range: { sheetId: sid, dimension: 'ROWS', startIndex: 4, endIndex: 5 },
          properties: { pixelSize: 48 },
          fields: 'pixelSize',
        },
      },
      {
        updateDimensionProperties: {
          range: { sheetId: sid, dimension: 'ROWS', startIndex: 7, endIndex: 16 },
          properties: { pixelSize: 34 },
          fields: 'pixelSize',
        },
      },
      // Hero banner styling
      {
        repeatCell: {
          range: { sheetId: sid, startRowIndex: 0, endRowIndex: 1, startColumnIndex: 0, endColumnIndex: 6 },
          cell: {
            userEnteredFormat: {
              backgroundColor: RGB.navy,
              textFormat: { foregroundColor: RGB.white, fontFamily: 'Inter', fontSize: 15, bold: true },
              verticalAlignment: 'MIDDLE',
              padding: { left: 16, right: 16, top: 8, bottom: 8 },
            },
          },
          fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,padding)',
        },
      },
      {
        repeatCell: {
          range: { sheetId: sid, startRowIndex: 1, endRowIndex: 2, startColumnIndex: 0, endColumnIndex: 6 },
          cell: {
            userEnteredFormat: {
              backgroundColor: RGB.slateNavy,
              textFormat: { foregroundColor: RGB.gold, fontFamily: 'Inter', fontSize: 9, bold: true },
              verticalAlignment: 'MIDDLE',
              padding: { left: 16, right: 16 },
              borders: { bottom: makeSolidBorder(RGB.gold, 'SOLID_MEDIUM') },
            },
          },
          fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,padding,borders)',
        },
      },
      // KPI Cards (Rows 4-6)
      {
        repeatCell: {
          range: { sheetId: sid, startRowIndex: 3, endRowIndex: 4, startColumnIndex: 0, endColumnIndex: 6 },
          cell: {
            userEnteredFormat: {
              backgroundColor: RGB.offWhite,
              textFormat: { foregroundColor: RGB.muted, fontFamily: 'Inter', fontSize: 9, bold: true },
              verticalAlignment: 'MIDDLE',
              padding: { left: 14, top: 10 },
              borders: {
                top: makeSolidBorder(RGB.gold, 'SOLID_MEDIUM'),
                left: makeSolidBorder(RGB.border),
                right: makeSolidBorder(RGB.border),
              },
            },
          },
          fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,padding,borders)',
        },
      },
      {
        repeatCell: {
          range: { sheetId: sid, startRowIndex: 4, endRowIndex: 5, startColumnIndex: 0, endColumnIndex: 6 },
          cell: {
            userEnteredFormat: {
              backgroundColor: RGB.offWhite,
              textFormat: { foregroundColor: RGB.navy, fontFamily: 'Inter', fontSize: 22, bold: true },
              verticalAlignment: 'MIDDLE',
              horizontalAlignment: 'LEFT',
              padding: { left: 14 },
              borders: { left: makeSolidBorder(RGB.border), right: makeSolidBorder(RGB.border) },
            },
          },
          fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,horizontalAlignment,padding,borders)',
        },
      },
      {
        repeatCell: {
          range: { sheetId: sid, startRowIndex: 5, endRowIndex: 6, startColumnIndex: 0, endColumnIndex: 6 },
          cell: {
            userEnteredFormat: {
              backgroundColor: RGB.offWhite,
              textFormat: { foregroundColor: RGB.muted, fontFamily: 'Inter', fontSize: 9 },
              verticalAlignment: 'MIDDLE',
              padding: { left: 14, bottom: 10 },
              borders: {
                bottom: makeSolidBorder(RGB.border),
                left: makeSolidBorder(RGB.border),
                right: makeSolidBorder(RGB.border),
              },
            },
          },
          fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,padding,borders)',
        },
      },
      // Service Breakdown Table Header (Row 8)
      {
        repeatCell: {
          range: { sheetId: sid, startRowIndex: 7, endRowIndex: 8, startColumnIndex: 0, endColumnIndex: 6 },
          cell: {
            userEnteredFormat: {
              backgroundColor: RGB.slateNavy,
              textFormat: { foregroundColor: RGB.white, fontFamily: 'Inter', fontSize: 10, bold: true },
              verticalAlignment: 'MIDDLE',
              padding: { left: 12, right: 12 },
            },
          },
          fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,padding)',
        },
      },
      // Service Breakdown Rows (Rows 9..15)
      {
        repeatCell: {
          range: {
            sheetId: sid,
            startRowIndex: 8,
            endRowIndex: 8 + TRACKED_SERVICES.length,
            startColumnIndex: 0,
            endColumnIndex: 6,
          },
          cell: {
            userEnteredFormat: {
              backgroundColor: RGB.white,
              textFormat: { foregroundColor: RGB.ink, fontFamily: 'Inter', fontSize: 10 },
              verticalAlignment: 'MIDDLE',
              padding: { left: 12, right: 12 },
              borders: {
                bottom: makeSolidBorder(RGB.border),
                left: makeSolidBorder(RGB.border),
                right: makeSolidBorder(RGB.border),
              },
            },
          },
          fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,padding,borders)',
        },
      },
      // Format Share of Total column as percentage
      {
        repeatCell: {
          range: {
            sheetId: sid,
            startRowIndex: 8,
            endRowIndex: 8 + TRACKED_SERVICES.length,
            startColumnIndex: 4,
            endColumnIndex: 5,
          },
          cell: {
            userEnteredFormat: {
              numberFormat: { type: 'PERCENT', pattern: '0.0%' },
              horizontalAlignment: 'RIGHT',
            },
          },
          fields: 'userEnteredFormat(numberFormat,horizontalAlignment)',
        },
      },
      // Workbook Guide Header (Row 17)
      {
        repeatCell: {
          range: { sheetId: sid, startRowIndex: 16, endRowIndex: 17, startColumnIndex: 0, endColumnIndex: 6 },
          cell: {
            userEnteredFormat: {
              backgroundColor: RGB.offWhite,
              textFormat: { foregroundColor: RGB.navy, fontFamily: 'Inter', fontSize: 10, bold: true },
              verticalAlignment: 'MIDDLE',
              padding: { left: 12 },
              borders: { bottom: makeSolidBorder(RGB.gold, 'SOLID_MEDIUM') },
            },
          },
          fields: 'userEnteredFormat(backgroundColor,textFormat,verticalAlignment,padding,borders)',
        },
      },
      {
        repeatCell: {
          range: { sheetId: sid, startRowIndex: 17, endRowIndex: 20, startColumnIndex: 0, endColumnIndex: 1 },
          cell: {
            userEnteredFormat: {
              textFormat: { foregroundColor: RGB.navy, fontFamily: 'Inter', fontSize: 10, bold: true },
              verticalAlignment: 'MIDDLE',
              padding: { left: 12 },
              borders: { bottom: makeSolidBorder(RGB.border) },
            },
          },
          fields: 'userEnteredFormat(textFormat,verticalAlignment,padding,borders)',
        },
      },
      {
        repeatCell: {
          range: { sheetId: sid, startRowIndex: 17, endRowIndex: 20, startColumnIndex: 1, endColumnIndex: 6 },
          cell: {
            userEnteredFormat: {
              textFormat: { foregroundColor: RGB.muted, fontFamily: 'Inter', fontSize: 10 },
              verticalAlignment: 'MIDDLE',
              borders: { bottom: makeSolidBorder(RGB.border) },
            },
          },
          fields: 'userEnteredFormat(textFormat,verticalAlignment,borders)',
        },
      }
    );
  }

  // 2. Inquiries Tab Styling + Status Conditional Formatting
  if (sheetIds.Inquiries !== undefined) {
    const sid = sheetIds.Inquiries;
    const existing = existingSheets.Inquiries;
    requests.push(
      ...buildDataSheetStyleRequests({
        sheetId: sid,
        columnWidths: [130, 165, 180, 215, 150, 140, 150, 195, 340, 145, 155, 130, 155, 150],
        frozenColumns: 0,
        dataRowCount: counts.inquiries,
        wrapColumnIndices: [8],
        centerColumnIndices: [0, 9],
        bannerMergeEndCol: 13,
        existingRowCount: existing?.rowCount,
        existingColumnCount: existing?.columnCount,
        existingConditionalRuleCount: existing?.conditionalFormatRuleCount,
      }),
      addExactTextPillRule(sid, 9, counts.inquiries, 'new', RGB.amberBg, RGB.amberFg),
      addExactTextPillRule(sid, 9, counts.inquiries, 'read', RGB.slateBg, RGB.slateFg),
      addExactTextPillRule(sid, 9, counts.inquiries, 'responded', RGB.blueBg, RGB.blueFg),
      addExactTextPillRule(sid, 9, counts.inquiries, 'converted_to_lead', RGB.emeraldBg, RGB.emeraldFg),
      addExactTextPillRule(sid, 9, counts.inquiries, 'archived', RGB.slateBg, RGB.slateFg),
      addExactTextPillRule(sid, 9, counts.inquiries, 'spam', RGB.roseBg, RGB.roseFg)
    );
  }

  // 3. Leads Tab Styling + Stage & Priority Conditional Formatting
  if (sheetIds.Leads !== undefined) {
    const sid = sheetIds.Leads;
    const existing = existingSheets.Leads;
    requests.push(
      ...buildDataSheetStyleRequests({
        sheetId: sid,
        columnWidths: [145, 160, 175, 210, 145, 135, 190, 165, 105, 130, 150, 140, 140, 290, 145],
        frozenColumns: 0,
        dataRowCount: counts.leads,
        wrapColumnIndices: [13],
        centerColumnIndices: [7, 8],
        bannerMergeEndCol: 14,
        existingRowCount: existing?.rowCount,
        existingColumnCount: existing?.columnCount,
        existingConditionalRuleCount: existing?.conditionalFormatRuleCount,
      }),
      addExactTextPillRule(sid, 7, counts.leads, 'new_lead', RGB.amberBg, RGB.amberFg),
      addExactTextPillRule(sid, 7, counts.leads, 'contacted', RGB.slateBg, RGB.slateFg),
      addExactTextPillRule(sid, 7, counts.leads, 'qualified', RGB.blueBg, RGB.blueFg),
      addExactTextPillRule(sid, 7, counts.leads, 'consultation_scheduled', RGB.indigoBg, RGB.indigoFg),
      addExactTextPillRule(sid, 7, counts.leads, 'follow_up_required', RGB.amberBg, RGB.amberFg),
      addExactTextPillRule(sid, 7, counts.leads, 'converted', RGB.emeraldBg, RGB.emeraldFg),
      addExactTextPillRule(sid, 7, counts.leads, 'lost', RGB.roseBg, RGB.roseFg),
      addExactTextPillRule(sid, 8, counts.leads, 'urgent', RGB.roseBg, RGB.roseFg),
      addExactTextPillRule(sid, 8, counts.leads, 'high', RGB.amberBg, RGB.amberFg),
      addExactTextPillRule(sid, 8, counts.leads, 'normal', RGB.blueBg, RGB.blueFg),
      addExactTextPillRule(sid, 8, counts.leads, 'low', RGB.slateBg, RGB.slateFg)
    );
  }

  // 4. Follow-ups Tab Styling + Status Conditional Formatting
  if (sheetIds['Follow-ups'] !== undefined) {
    const sid = sheetIds['Follow-ups'];
    const existing = existingSheets['Follow-ups'];
    requests.push(
      ...buildDataSheetStyleRequests({
        sheetId: sid,
        columnWidths: [140, 145, 115, 180, 185, 240, 155, 300, 145, 145],
        frozenColumns: 0,
        dataRowCount: counts.followUps,
        wrapColumnIndices: [5, 7],
        centerColumnIndices: [2],
        bannerMergeEndCol: 9,
        existingRowCount: existing?.rowCount,
        existingColumnCount: existing?.columnCount,
        existingConditionalRuleCount: existing?.conditionalFormatRuleCount,
      }),
      addExactTextPillRule(sid, 2, counts.followUps, 'pending', RGB.amberBg, RGB.amberFg),
      addExactTextPillRule(sid, 2, counts.followUps, 'completed', RGB.emeraldBg, RGB.emeraldFg),
      addExactTextPillRule(sid, 2, counts.followUps, 'cancelled', RGB.slateBg, RGB.slateFg)
    );
  }

  return requests;
}

async function sheetsApiFetch<T>(
  url: string,
  accessToken: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const errBody = (await res.json()) as { error?: { message?: string; status?: string } };
      if (errBody?.error?.message) {
        detail = errBody.error.message;
      }
    } catch {
      // ignore json parse failure
    }
    if (res.status === 401) {
      throw new Error(
        'Your Google Sheets session expired. Please click "Sign in with Google" to reconnect.'
      );
    }
    if (res.status === 403) {
      throw new Error(
        `Google Sheets access denied: ${detail}. Make sure the signed-in Google account has Editor permission on this spreadsheet.`
      );
    }
    if (res.status === 404) {
      throw new Error(
        'Spreadsheet not found. Double-check the Google Sheets URL or Spreadsheet ID.'
      );
    }
    throw new Error(`Google Sheets API error: ${detail}`);
  }

  return (await res.json()) as T;
}

export async function fetchSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMetadata> {
  const fields = encodeURIComponent(
    'spreadsheetId,spreadsheetUrl,properties.title,sheets(properties(sheetId,title,index,gridProperties(rowCount,columnCount)),conditionalFormats)'
  );
  const data = await sheetsApiFetch<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
    sheets?: {
      properties: {
        sheetId: number;
        title: string;
        index: number;
        gridProperties?: { rowCount?: number; columnCount?: number };
      };
      conditionalFormats?: unknown[];
    }[];
  }>(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}?fields=${fields}`, accessToken);

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'Untitled Spreadsheet',
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    sheets: (data.sheets ?? []).map((s) => ({
      sheetId: s.properties.sheetId,
      title: s.properties.title,
      index: s.properties.index,
      rowCount: s.properties.gridProperties?.rowCount,
      columnCount: s.properties.gridProperties?.columnCount,
      conditionalFormatRuleCount: s.conditionalFormats?.length ?? 0,
    })),
  };
}

export async function createExpathSpreadsheet(
  accessToken: string,
  title: string = 'Expath Website Inquiries'
): Promise<SpreadsheetMetadata> {
  const data = await sheetsApiFetch<{
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
    sheets?: { properties: SpreadsheetTabInfo }[];
  }>(SHEETS_API_BASE, accessToken, {
    method: 'POST',
    body: JSON.stringify({
      properties: {
        title: title.trim() || 'Expath Website Inquiries',
        timeZone: 'Asia/Manila',
      },
      sheets: [
        { properties: { title: 'Dashboard', index: 0 } },
        { properties: { title: 'Inquiries', index: 1 } },
        { properties: { title: 'Leads', index: 2 } },
        { properties: { title: 'Follow-ups', index: 3 } },
      ],
    }),
  });

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || title,
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    sheets: (data.sheets ?? []).map((s) => s.properties),
  };
}

export async function designAndSyncExpathSpreadsheet(
  accessToken: string,
  spreadsheetId: string,
  records: {
    inquiries: InquiryRecord[];
    leads: LeadRecord[];
    followUps: FollowUpRecord[];
  },
  options: SheetSyncOptions
): Promise<SheetSyncResult> {
  // 1. Always inspect existing metadata first (never assume "Sheet1")
  const initialMeta = await fetchSpreadsheetMetadata(accessToken, spreadsheetId);
  const desiredTabs: ('Dashboard' | 'Inquiries' | 'Leads' | 'Follow-ups')[] = [];
  if (options.syncDashboard) desiredTabs.push('Dashboard');
  if (options.syncInquiries) desiredTabs.push('Inquiries');
  if (options.syncLeads) desiredTabs.push('Leads');
  if (options.syncFollowUps) desiredTabs.push('Follow-ups');

  if (desiredTabs.length === 0) {
    throw new Error('Select at least one spreadsheet tab to sync.');
  }

  const existingByName = new Map(initialMeta.sheets.map((s) => [s.title, s]));
  const structureRequests: Record<string, unknown>[] = [];

  // If spreadsheet only has a single untouched default tab (like "Sheet1"), rename it to our first target tab
  let renamedDefaultUsed = false;
  if (
    initialMeta.sheets.length === 1 &&
    !desiredTabs.includes(initialMeta.sheets[0].title as (typeof desiredTabs)[number])
  ) {
    const firstTab = initialMeta.sheets[0];
    structureRequests.push({
      updateSheetProperties: {
        properties: {
          sheetId: firstTab.sheetId,
          title: desiredTabs[0],
        },
        fields: 'title',
      },
    });
    existingByName.set(desiredTabs[0], { ...firstTab, title: desiredTabs[0] });
    renamedDefaultUsed = true;
  }

  for (let i = 0; i < desiredTabs.length; i++) {
    const tabName = desiredTabs[i];
    if (existingByName.has(tabName)) continue;
    if (i === 0 && renamedDefaultUsed) continue;
    structureRequests.push({
      addSheet: {
        properties: {
          title: tabName,
        },
      },
    });
  }

  if (structureRequests.length > 0) {
    await sheetsApiFetch(`${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`, accessToken, {
      method: 'POST',
      body: JSON.stringify({ requests: structureRequests }),
    });
  }

  // Re-fetch metadata to get exact final sheetIds, grid sizes, and existing conditional rules
  const finalMeta = await fetchSpreadsheetMetadata(accessToken, spreadsheetId);
  const sheetIdMap: Partial<Record<'Dashboard' | 'Inquiries' | 'Leads' | 'Follow-ups', number>> = {};
  const existingSheetsMap: Partial<
    Record<
      'Dashboard' | 'Inquiries' | 'Leads' | 'Follow-ups',
      { rowCount?: number; columnCount?: number; conditionalFormatRuleCount?: number }
    >
  > = {};
  for (const s of finalMeta.sheets) {
    if (
      s.title === 'Dashboard' ||
      s.title === 'Inquiries' ||
      s.title === 'Leads' ||
      s.title === 'Follow-ups'
    ) {
      sheetIdMap[s.title] = s.sheetId;
      existingSheetsMap[s.title] = {
        rowCount: s.rowCount,
        columnCount: s.columnCount,
        conditionalFormatRuleCount: s.conditionalFormatRuleCount,
      };
    }
  }

  const syncedAtIso = new Date().toISOString();
  const syncedAtDisplay = formatManilaTimestamp(syncedAtIso);

  const built = buildWorkbookValues({
    inquiries: records.inquiries,
    leads: records.leads,
    followUps: records.followUps,
    includeSensitiveFields: options.includeSensitiveFields,
    syncedAtDisplay,
  });

  // 2. Clear managed tab ranges cleanly before writing latest rows (open-ended ranges prevent row-cap clipping)
  const clearRanges: string[] = [];
  if (options.syncDashboard) clearRanges.push("'Dashboard'!A1:Z");
  if (options.syncInquiries) clearRanges.push("'Inquiries'!A1:N");
  if (options.syncLeads) clearRanges.push("'Leads'!A1:O");
  if (options.syncFollowUps) clearRanges.push("'Follow-ups'!A1:J");

  await sheetsApiFetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchClear`,
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ ranges: clearRanges }),
    }
  );

  // 3. Write untrusted CRM data tabs with valueInputOption=RAW (prevents any formula injection!)
  const rawDataUpdates: { range: string; values: string[][] }[] = [];
  if (options.syncInquiries) {
    rawDataUpdates.push({ range: "'Inquiries'!A1", values: built.inquiryRows });
  }
  if (options.syncLeads) {
    rawDataUpdates.push({ range: "'Leads'!A1", values: built.leadRows });
  }
  if (options.syncFollowUps) {
    rawDataUpdates.push({ range: "'Follow-ups'!A1", values: built.followUpRows });
  }

  if (rawDataUpdates.length > 0) {
    await sheetsApiFetch(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          valueInputOption: 'RAW',
          data: rawDataUpdates,
        }),
      }
    );
  }

  // 4. Write Dashboard tab with USER_ENTERED so live COUNTA / COUNTIF formulas evaluate dynamically
  if (options.syncDashboard) {
    await sheetsApiFetch(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          valueInputOption: 'USER_ENTERED',
          data: [{ range: "'Dashboard'!A1", values: built.dashboardRows }],
        }),
      }
    );
  }

  // 5. Apply modern Expath visual styling, column widths, freezes, filters, and status pills
  const styleRequests = buildModernWorkbookDesignRequests({
    sheetIds: sheetIdMap,
    counts: {
      inquiries: records.inquiries.length,
      leads: records.leads.length,
      followUps: records.followUps.length,
    },
    existingSheets: existingSheetsMap,
  });

  if (styleRequests.length > 0) {
    await sheetsApiFetch(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({ requests: styleRequests }),
      }
    );
  }

  return {
    spreadsheetId: finalMeta.spreadsheetId,
    spreadsheetTitle: finalMeta.title,
    spreadsheetUrl: finalMeta.spreadsheetUrl,
    syncedAtIso,
    syncedAtDisplay,
    counts: {
      inquiries: records.inquiries.length,
      leads: records.leads.length,
      followUps: records.followUps.length,
    },
    tabsUpdated: desiredTabs,
  };
}

/**
 * Fast, lightweight data-only sync used by Live Auto-Sync in the Admin Portal.
 * Updates rows across selected tabs while preserving existing Expath styling,
 * filters, and Dashboard formulas. Automatically delegates to full
 * designAndSyncExpathSpreadsheet if any requested tab does not yet exist.
 */
export async function syncExpathSpreadsheetDataOnly(
  accessToken: string,
  spreadsheetId: string,
  records: {
    inquiries: InquiryRecord[];
    leads: LeadRecord[];
    followUps: FollowUpRecord[];
  },
  options: SheetSyncOptions
): Promise<SheetSyncResult> {
  const meta = await fetchSpreadsheetMetadata(accessToken, spreadsheetId);
  const existingTitles = new Set(meta.sheets.map((s) => s.title));

  const desiredTabs: ('Dashboard' | 'Inquiries' | 'Leads' | 'Follow-ups')[] = [];
  if (options.syncDashboard) desiredTabs.push('Dashboard');
  if (options.syncInquiries) desiredTabs.push('Inquiries');
  if (options.syncLeads) desiredTabs.push('Leads');
  if (options.syncFollowUps) desiredTabs.push('Follow-ups');

  if (desiredTabs.length === 0) {
    throw new Error('Select at least one spreadsheet tab to sync.');
  }

  // If any required tab is missing, run the full design & sync once
  const missingAnyTab = desiredTabs.some((t) => !existingTitles.has(t));
  if (missingAnyTab) {
    return designAndSyncExpathSpreadsheet(accessToken, spreadsheetId, records, options);
  }

  const syncedAtIso = new Date().toISOString();
  const syncedAtDisplay = formatManilaTimestamp(syncedAtIso);

  const built = buildWorkbookValues({
    inquiries: records.inquiries,
    leads: records.leads,
    followUps: records.followUps,
    includeSensitiveFields: options.includeSensitiveFields,
    syncedAtDisplay,
  });

  const clearRanges: string[] = [];
  if (options.syncInquiries) clearRanges.push("'Inquiries'!A1:N");
  if (options.syncLeads) clearRanges.push("'Leads'!A1:O");
  if (options.syncFollowUps) clearRanges.push("'Follow-ups'!A1:J");

  if (clearRanges.length > 0) {
    await sheetsApiFetch(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchClear`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({ ranges: clearRanges }),
      }
    );
  }

  const rawDataUpdates: { range: string; values: string[][] }[] = [];
  if (options.syncInquiries) {
    rawDataUpdates.push({ range: "'Inquiries'!A1", values: built.inquiryRows });
  }
  if (options.syncLeads) {
    rawDataUpdates.push({ range: "'Leads'!A1", values: built.leadRows });
  }
  if (options.syncFollowUps) {
    rawDataUpdates.push({ range: "'Follow-ups'!A1", values: built.followUpRows });
  }

  if (rawDataUpdates.length > 0) {
    await sheetsApiFetch(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          valueInputOption: 'RAW',
          data: rawDataUpdates,
        }),
      }
    );
  }

  // Update Dashboard last-synced subtitle cell without rewriting merged layout
  if (options.syncDashboard) {
    await sheetsApiFetch(
      `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        body: JSON.stringify({
          valueInputOption: 'USER_ENTERED',
          data: [
            {
              range: "'Dashboard'!A2",
              values: [
                [`Synced from Expath Management Portal  ·  ${syncedAtDisplay} (Asia/Manila)`],
              ],
            },
          ],
        }),
      }
    );
  }

  return {
    spreadsheetId: meta.spreadsheetId,
    spreadsheetTitle: meta.title,
    spreadsheetUrl: meta.spreadsheetUrl,
    syncedAtIso,
    syncedAtDisplay,
    counts: {
      inquiries: records.inquiries.length,
      leads: records.leads.length,
      followUps: records.followUps.length,
    },
    tabsUpdated: desiredTabs,
  };
}
