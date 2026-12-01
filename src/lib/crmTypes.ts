import type { Timestamp } from 'firebase/firestore';
import type { VisaFinderInquiryMetadata } from './visaFinderInquiry';

export type { VisaFinderInquiryMetadata };

export const INITIAL_SUPER_ADMIN_EMAIL = 'martiligando@gmail.com';
export const DEFAULT_TIMEZONE = 'Asia/Manila';

export type CrmRole = 'super_admin' | 'admin' | 'staff';
export type CrmUserStatus = 'active' | 'inactive';
export type ThemePreference = 'light' | 'dark' | 'system';

export type InquiryStatus =
  | 'new'
  | 'read'
  | 'responded'
  | 'converted_to_lead'
  | 'archived'
  | 'spam';

export type LeadStage =
  | 'new_lead'
  | 'contacted'
  | 'qualified'
  | 'consultation_scheduled'
  | 'follow_up_required'
  | 'converted'
  | 'lost';

export type LeadPriority = 'low' | 'normal' | 'high' | 'urgent';

export type CommunicationChannel =
  | 'email'
  | 'phone_call'
  | 'whatsapp'
  | 'messenger'
  | 'consultation'
  | 'in_person_meeting'
  | 'other';

export type FollowUpStatus = 'pending' | 'completed' | 'cancelled';
export type TestimonialStatus = 'draft' | 'published' | 'archived';

export type NotificationType =
  | 'inquiry'
  | 'lead_assigned'
  | 'lead_converted'
  | 'follow_up'
  | 'testimonial'
  | 'system';

export interface CrmUser {
  id: string;
  email: string;
  name: string;
  role: CrmRole;
  status: CrmUserStatus;
  uid: string;
  timezone: string;
  themePreference: ThemePreference;
  createdByEmail: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
  lastLoginAt?: Timestamp | null;
}

export interface InquiryRecord {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  nationality: string;
  service: string;
  currentLocation: string;
  message: string;
  consent: boolean;
  status: InquiryStatus;
  assignedTo: string;
  assignedToName: string;
  convertedLeadId: string;
  leadSource: string;
  submissionPage: string;
  landingPage: string;
  referringUrl: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  visaFinder?: VisaFinderInquiryMetadata;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface InquiryNote {
  id: string;
  inquiryId: string;
  body: string;
  authorUid: string;
  authorEmail: string;
  authorName: string;
  createdAt: Timestamp | null;
}

export interface LeadRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  nationality: string;
  currentLocation: string;
  service: string;
  stage: LeadStage;
  priority: LeadPriority;
  source: string;
  assignedTo: string;
  assignedToName: string;
  originalInquiryId: string;
  consultationDate: string;
  nextFollowUpAt: string;
  lastContactAt: string;
  summary: string;
  lossReason: string;
  archived: boolean;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  createdByUid: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface LeadNote {
  id: string;
  leadId: string;
  body: string;
  authorUid: string;
  authorEmail: string;
  authorName: string;
  createdAt: Timestamp | null;
}

export interface CommunicationRecord {
  id: string;
  leadId: string;
  channel: CommunicationChannel;
  summary: string;
  outcome: string;
  communicatedAt: string;
  authorUid: string;
  authorEmail: string;
  authorName: string;
  createdAt: Timestamp | null;
}

export interface FollowUpRecord {
  id: string;
  leadId: string;
  leadName: string;
  service: string;
  title: string;
  notes: string;
  dueAt: string;
  assignedTo: string;
  assignedToName: string;
  status: FollowUpStatus;
  completedAt: string;
  createdByUid: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface TestimonialRecord {
  id: string;
  clientName: string;
  service: string;
  quote: string;
  rating: number;
  source: string;
  reviewDate: string;
  status: TestimonialStatus;
  featured: boolean;
  displayOrder: number;
  photoUrl: string;
  screenshotUrl: string;
  consentConfirmed: boolean;
  internalNotes: string;
  createdByUid: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PublicTestimonialRecord {
  id: string;
  clientName: string;
  service: string;
  quote: string;
  rating: number;
  source: string;
  reviewDate: string;
  featured: boolean;
  displayOrder: number;
  photoUrl: string;
  updatedAt: Timestamp | null;
}

export interface ActivityLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorName: string;
  actorRole: CrmRole;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: Timestamp | null;
}

export interface CrmNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  link: string;
  targetEmail: string;
  readByEmails: string[];
  createdByUid: string;
  createdAt: Timestamp | null;
}

export interface IntegrationConfig {
  id: string;
  provider: 'google_sheets';
  status: 'not_connected' | 'configured' | 'connected';
  spreadsheetId: string;
  spreadsheetTitle: string;
  lastSyncedAt: string;
  syncInquiries: boolean;
  syncLeads: boolean;
  syncFollowUps: boolean;
  syncSummary: boolean;
  includeSensitiveFields: boolean;
  updatedByEmail: string;
  updatedAt: Timestamp | null;
}

export interface SyncJobRecord {
  id: string;
  provider: string;
  status: 'not_connected' | 'queued' | 'completed' | 'failed';
  summary: string;
  triggeredByEmail: string;
  createdAt: Timestamp | null;
}

export interface SystemSettings {
  id: string;
  defaultLeadPriority: LeadPriority;
  defaultFollowUpDays: number;
  defaultTimezone: string;
  leadSources: string[];
  inquiryRetentionDays: number;
  archiveRetentionDays: number;
  updatedByEmail: string;
  updatedAt: Timestamp | null;
}

export const INQUIRY_STATUS_META: Record<
  InquiryStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: 'New',
    badgeClass:
      'bg-[#F5C400]/20 text-[#8A6B00] dark:bg-[#F5C400]/20 dark:text-[#F5C400] border-[#F5C400]/40',
  },
  read: {
    label: 'Read',
    badgeClass:
      'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  },
  responded: {
    label: 'Responded',
    badgeClass:
      'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  },
  converted_to_lead: {
    label: 'Converted to Lead',
    badgeClass:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
  archived: {
    label: 'Archived',
    badgeClass:
      'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700',
  },
  spam: {
    label: 'Spam',
    badgeClass:
      'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300 border-red-200 dark:border-red-800',
  },
};

export const LEAD_STAGES: {
  key: LeadStage;
  label: string;
  shortLabel: string;
  badgeClass: string;
  accentBar: string;
}[] = [
  {
    key: 'new_lead',
    label: 'New Lead',
    shortLabel: 'New',
    badgeClass:
      'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 border-sky-200 dark:border-sky-800',
    accentBar: 'bg-sky-500',
  },
  {
    key: 'contacted',
    label: 'Contacted',
    shortLabel: 'Contacted',
    badgeClass:
      'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
    accentBar: 'bg-indigo-500',
  },
  {
    key: 'qualified',
    label: 'Qualified',
    shortLabel: 'Qualified',
    badgeClass:
      'bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 border-violet-200 dark:border-violet-800',
    accentBar: 'bg-violet-500',
  },
  {
    key: 'consultation_scheduled',
    label: 'Consultation Scheduled',
    shortLabel: 'Consultation',
    badgeClass:
      'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    accentBar: 'bg-[#F5C400]',
  },
  {
    key: 'follow_up_required',
    label: 'Follow-up Required',
    shortLabel: 'Follow-up',
    badgeClass:
      'bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300 border-orange-200 dark:border-orange-800',
    accentBar: 'bg-orange-500',
  },
  {
    key: 'converted',
    label: 'Converted',
    shortLabel: 'Converted',
    badgeClass:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    accentBar: 'bg-emerald-500',
  },
  {
    key: 'lost',
    label: 'Lost',
    shortLabel: 'Lost',
    badgeClass:
      'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    accentBar: 'bg-rose-500',
  },
];

export const LEAD_STAGE_MAP = Object.fromEntries(
  LEAD_STAGES.map((stage) => [stage.key, stage])
) as Record<LeadStage, (typeof LEAD_STAGES)[number]>;

export const LEAD_PRIORITY_META: Record<
  LeadPriority,
  { label: string; badgeClass: string }
> = {
  low: {
    label: 'Low',
    badgeClass:
      'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  },
  normal: {
    label: 'Normal',
    badgeClass:
      'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  },
  high: {
    label: 'High',
    badgeClass:
      'bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  urgent: {
    label: 'Urgent',
    badgeClass:
      'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300 border-red-200 dark:border-red-800',
  },
};

export const COMMUNICATION_CHANNEL_LABELS: Record<CommunicationChannel, string> = {
  email: 'Email',
  phone_call: 'Phone Call',
  whatsapp: 'WhatsApp',
  messenger: 'Messenger',
  consultation: 'Consultation',
  in_person_meeting: 'In-Person Meeting',
  other: 'Other',
};

export const DEFAULT_LEAD_SOURCES = [
  'Direct Website',
  'Visa Finder',
  'Organic Search',
  'Google Ads',
  'Facebook / Meta',
  'Referral',
  'Walk-In / Cebu Office',
  'WhatsApp / Phone',
  'Partner / PRA',
];

export const DEFAULT_SYSTEM_SETTINGS: Omit<SystemSettings, 'id' | 'updatedByEmail' | 'updatedAt'> = {
  defaultLeadPriority: 'normal',
  defaultFollowUpDays: 2,
  defaultTimezone: DEFAULT_TIMEZONE,
  leadSources: DEFAULT_LEAD_SOURCES,
  inquiryRetentionDays: 365,
  archiveRetentionDays: 730,
};

export function emailToKey(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_');
}

export function generateEntityId(prefix: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12) || 'rec';
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  return `${safePrefix}_${rand}`;
}

export function toMillis(ts: Timestamp | Date | string | null | undefined): number {
  if (!ts) return 0;
  if (typeof ts === 'string') {
    const parsed = Date.parse(ts);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  if (ts instanceof Date) return ts.getTime();
  if (typeof ts === 'object' && 'toMillis' in ts && typeof ts.toMillis === 'function') {
    return ts.toMillis();
  }
  return 0;
}
