import type { FollowUpRecord, InquiryRecord, LeadRecord } from './crmTypes';
import { toMillis } from './crmTypes';

export interface SheetTabSchema {
  tabName: 'Inquiries' | 'Leads' | 'Follow-ups' | 'Summary';
  upsertKey: string;
  description: string;
  columns: string[];
}

export const GOOGLE_SHEETS_PLANNED_TABS: SheetTabSchema[] = [
  {
    tabName: 'Inquiries',
    upsertKey: 'inquiry_id',
    description: 'One-way mirror of website consultation inquiries with attribution and conversion link.',
    columns: [
      'inquiry_id',
      'reference_id',
      'submitted_at',
      'full_name',
      'email',
      'phone',
      'nationality',
      'service',
      'status',
      'assigned_staff',
      'converted_lead_id',
      'lead_source',
      'submission_page',
      'utm_campaign',
    ],
  },
  {
    tabName: 'Leads',
    upsertKey: 'lead_id',
    description: 'Consultancy CRM pipeline opportunities synced by unique lead ID (upsert, no duplicates).',
    columns: [
      'lead_id',
      'created_at',
      'full_name',
      'email',
      'phone',
      'nationality',
      'service',
      'stage',
      'priority',
      'source',
      'assigned_staff',
      'consultation_date',
      'next_follow_up_at',
      'last_contact_at',
      'original_inquiry_id',
    ],
  },
  {
    tabName: 'Follow-ups',
    upsertKey: 'follow_up_id',
    description: 'Scheduled and completed consultant follow-up tasks.',
    columns: [
      'follow_up_id',
      'lead_id',
      'lead_name',
      'service',
      'title',
      'due_at',
      'status',
      'assigned_staff',
      'completed_at',
    ],
  },
  {
    tabName: 'Summary',
    upsertKey: 'metric_key',
    description: 'High-level operational snapshot computed from live Firestore data.',
    columns: ['metric_key', 'label', 'value', 'generated_at'],
  },
];

export function mapInquiryToSheetRow(
  inq: InquiryRecord,
  includeSensitiveFields: boolean
): Record<string, string> {
  return {
    inquiry_id: inq.id,
    reference_id: inq.referenceId,
    submitted_at: toMillis(inq.createdAt) ? new Date(toMillis(inq.createdAt)).toISOString() : '',
    full_name: inq.fullName,
    email: includeSensitiveFields ? inq.email : '[Redacted]',
    phone: includeSensitiveFields ? inq.phone : '[Redacted]',
    nationality: inq.nationality,
    service: inq.service,
    status: inq.status,
    assigned_staff: inq.assignedToName || inq.assignedTo,
    converted_lead_id: inq.convertedLeadId,
    lead_source: inq.leadSource,
    submission_page: inq.submissionPage,
    utm_campaign: inq.utmCampaign,
  };
}

export function mapLeadToSheetRow(
  lead: LeadRecord,
  includeSensitiveFields: boolean
): Record<string, string> {
  return {
    lead_id: lead.id,
    created_at: toMillis(lead.createdAt) ? new Date(toMillis(lead.createdAt)).toISOString() : '',
    full_name: lead.fullName,
    email: includeSensitiveFields ? lead.email : '[Redacted]',
    phone: includeSensitiveFields ? lead.phone : '[Redacted]',
    nationality: lead.nationality,
    service: lead.service,
    stage: lead.stage,
    priority: lead.priority,
    source: lead.source,
    assigned_staff: lead.assignedToName || lead.assignedTo,
    consultation_date: lead.consultationDate,
    next_follow_up_at: lead.nextFollowUpAt,
    last_contact_at: lead.lastContactAt,
    original_inquiry_id: lead.originalInquiryId,
  };
}

export function mapFollowUpToSheetRow(fu: FollowUpRecord): Record<string, string> {
  return {
    follow_up_id: fu.id,
    lead_id: fu.leadId,
    lead_name: fu.leadName,
    service: fu.service,
    title: fu.title,
    due_at: fu.dueAt,
    status: fu.status,
    assigned_staff: fu.assignedToName || fu.assignedTo,
    completed_at: fu.completedAt,
  };
}
