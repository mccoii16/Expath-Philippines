import type { FollowUpRecord, InquiryRecord, LeadRecord } from './crmTypes';
import { toMillis } from './crmTypes';

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

/**
 * Neutralizes spreadsheet formula injection (CSV Injection / DDE) and applies RFC-4180 quoting.
 */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  let str = String(value);
  if (FORMULA_PREFIX.test(str)) {
    str = `'${str}`;
  }
  const needsQuotes = /[",\r\n]/.test(str);
  const escaped = str.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

export function buildCsvDocument(headers: string[], rows: unknown[][]): string {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headerLine, ...dataLines].join('\r\n');
}

function formatIso(ts: InquiryRecord['createdAt']): string {
  const ms = toMillis(ts);
  return ms ? new Date(ms).toISOString() : '';
}

export function buildInquiriesCsv(inquiries: InquiryRecord[]): string {
  const headers = [
    'Reference ID',
    'Submitted At (UTC)',
    'Full Name',
    'Email',
    'Phone / WhatsApp',
    'Nationality',
    'Current Location',
    'Service of Interest',
    'Status',
    'Assigned Staff',
    'Converted Lead ID',
    'Lead Source',
    'Submission Page',
    'Landing Page',
    'UTM Source',
    'UTM Medium',
    'UTM Campaign',
    'Message',
  ];
  const rows = inquiries.map((inq) => [
    inq.referenceId,
    formatIso(inq.createdAt),
    inq.fullName,
    inq.email,
    inq.phone,
    inq.nationality,
    inq.currentLocation,
    inq.service,
    inq.status,
    inq.assignedToName || inq.assignedTo,
    inq.convertedLeadId,
    inq.leadSource,
    inq.submissionPage,
    inq.landingPage,
    inq.utmSource,
    inq.utmMedium,
    inq.utmCampaign,
    inq.message,
  ]);
  return buildCsvDocument(headers, rows);
}

export function buildLeadsCsv(leads: LeadRecord[]): string {
  const headers = [
    'Lead ID',
    'Created At (UTC)',
    'Full Name',
    'Email',
    'Phone / WhatsApp',
    'Nationality',
    'Current Location',
    'Service',
    'Pipeline Stage',
    'Priority',
    'Source',
    'Assigned Staff',
    'Consultation Date',
    'Next Follow-up',
    'Last Contacted',
    'Original Inquiry ID',
    'Loss Reason',
    'Summary',
  ];
  const rows = leads.map((lead) => [
    lead.id,
    formatIso(lead.createdAt),
    lead.fullName,
    lead.email,
    lead.phone,
    lead.nationality,
    lead.currentLocation,
    lead.service,
    lead.stage,
    lead.priority,
    lead.source,
    lead.assignedToName || lead.assignedTo,
    lead.consultationDate,
    lead.nextFollowUpAt,
    lead.lastContactAt,
    lead.originalInquiryId,
    lead.lossReason,
    lead.summary,
  ]);
  return buildCsvDocument(headers, rows);
}

export function buildFollowUpsCsv(followUps: FollowUpRecord[]): string {
  const headers = [
    'Follow-up ID',
    'Lead Name',
    'Lead ID',
    'Service',
    'Task Title',
    'Due Date',
    'Status',
    'Assigned Staff',
    'Completed At',
    'Notes',
  ];
  const rows = followUps.map((fu) => [
    fu.id,
    fu.leadName,
    fu.leadId,
    fu.service,
    fu.title,
    fu.dueAt,
    fu.status,
    fu.assignedToName || fu.assignedTo,
    fu.completedAt,
    fu.notes,
  ]);
  return buildCsvDocument(headers, rows);
}

export function triggerCsvDownload(filename: string, csvContent: string): void {
  const blob = new Blob([`\uFEFF${csvContent}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
