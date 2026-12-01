import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  DEFAULT_SYSTEM_SETTINGS,
  DEFAULT_TIMEZONE,
  INITIAL_SUPER_ADMIN_EMAIL,
  emailToKey,
  generateEntityId,
  type ActivityLogRecord,
  type CommunicationChannel,
  type CommunicationRecord,
  type CrmNotification,
  type CrmRole,
  type CrmUser,
  type CrmUserStatus,
  type FollowUpRecord,
  type InquiryNote,
  type InquiryRecord,
  type InquiryStatus,
  type IntegrationConfig,
  type LeadNote,
  type LeadPriority,
  type LeadRecord,
  type LeadStage,
  type NotificationType,
  type PublicTestimonialRecord,
  type SyncJobRecord,
  type SystemSettings,
  type TestimonialRecord,
  type TestimonialStatus,
  type ThemePreference,
} from './crmTypes';
import { VERIFIED_TESTIMONIALS } from '../data/brand';
import type { MarketingAttribution } from './attribution';
import {
  sanitizeVisaFinderInquiryMetadata,
  type VisaFinderInquiryMetadata,
} from './visaFinderInquiry';

export interface CrmActor {
  uid: string;
  email: string;
  name: string;
  role: CrmRole;
}

function clip(value: string | null | undefined, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

// ============================================================================
// ACTIVITY LOG & NOTIFICATION HELPERS
// ============================================================================

export async function recordActivityLog(
  actor: CrmActor,
  params: {
    action: string;
    entityType: string;
    entityId: string;
    summary: string;
  }
): Promise<void> {
  const id = generateEntityId('log');
  try {
    await setDoc(doc(db, 'activityLogs', id), {
      actorUid: actor.uid,
      actorEmail: actor.email.toLowerCase(),
      actorName: clip(actor.name, 120) || actor.email,
      actorRole: actor.role,
      action: clip(params.action, 80),
      entityType: clip(params.entityType, 64),
      entityId: clip(params.entityId, 128),
      summary: clip(params.summary, 500),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    // Audit logging failures should be logged but not silently swallowed in error tracking
    console.error('Failed to write activity log:', err);
  }
}

export async function createNotification(
  actor: CrmActor,
  params: {
    type: NotificationType;
    title: string;
    body: string;
    link: string;
    targetEmail?: string;
  }
): Promise<void> {
  const id = generateEntityId('ntf');
  try {
    await setDoc(doc(db, 'notifications', id), {
      type: params.type,
      title: clip(params.title, 160),
      body: clip(params.body, 400),
      link: clip(params.link, 200),
      targetEmail: clip(params.targetEmail?.toLowerCase(), 160),
      readByEmails: [],
      createdByUid: actor.uid,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.error('Failed to write notification:', err);
  }
}

export async function markNotificationRead(
  notification: CrmNotification,
  userEmail: string
): Promise<void> {
  const lower = userEmail.toLowerCase();
  if (notification.readByEmails.includes(lower)) return;
  const next = Array.from(new Set([...notification.readByEmails, lower])).slice(0, 50);
  try {
    await updateDoc(doc(db, 'notifications', notification.id), {
      readByEmails: next,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notification.id}`);
  }
}

export async function markAllNotificationsRead(
  notifications: CrmNotification[],
  userEmail: string
): Promise<void> {
  const lower = userEmail.toLowerCase();
  const unread = notifications.filter((n) => !n.readByEmails.includes(lower));
  if (unread.length === 0) return;
  const batch = writeBatch(db);
  for (const n of unread) {
    const next = Array.from(new Set([...n.readByEmails, lower])).slice(0, 50);
    batch.update(doc(db, 'notifications', n.id), { readByEmails: next });
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'notifications');
  }
}

// ============================================================================
// PUBLIC CONSULTATION INQUIRY SUBMISSION
// ============================================================================

export async function submitPublicInquiry(input: {
  referenceId: string;
  fullName: string;
  email: string;
  phone: string;
  nationality: string;
  service: string;
  currentLocation: string;
  message: string;
  consent: boolean;
  attribution: MarketingAttribution;
  visaFinder?: VisaFinderInquiryMetadata | null;
}): Promise<string> {
  const id = generateEntityId('inq');
  const sanitizedVisaFinder = sanitizeVisaFinderInquiryMetadata(input.visaFinder);
  const payload: Record<string, unknown> = {
    referenceId: clip(input.referenceId, 32),
    fullName: clip(input.fullName, 120),
    email: clip(input.email, 160).toLowerCase(),
    phone: clip(input.phone, 32),
    nationality: clip(input.nationality, 100),
    service: clip(input.service, 120),
    currentLocation: clip(input.currentLocation, 120),
    message: clip(input.message, 3000),
    consent: Boolean(input.consent),
    status: 'new' as InquiryStatus,
    assignedTo: '',
    assignedToName: '',
    convertedLeadId: '',
    leadSource: clip(input.attribution.leadSource, 100) || 'Direct Website',
    submissionPage: clip(input.attribution.submissionPage, 200) || '/',
    landingPage: clip(input.attribution.landingPage, 200) || '/',
    referringUrl: clip(input.attribution.referringUrl, 500),
    utmSource: clip(input.attribution.utmSource, 120),
    utmMedium: clip(input.attribution.utmMedium, 120),
    utmCampaign: clip(input.attribution.utmCampaign, 120),
    utmContent: clip(input.attribution.utmContent, 120),
    utmTerm: clip(input.attribution.utmTerm, 120),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (sanitizedVisaFinder) {
    payload.visaFinder = sanitizedVisaFinder;
  }

  try {
    await setDoc(doc(db, 'inquiries', id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `inquiries/${id}`);
  }
}

// ============================================================================
// CRM USERS & AUTH BOOTSTRAP
// ============================================================================

export async function fetchCrmUserByEmail(email: string): Promise<CrmUser | null> {
  const key = emailToKey(email);
  try {
    const snap = await getDoc(doc(db, 'crmUsers', key));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<CrmUser, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `crmUsers/${key}`);
  }
}

export async function ensureInitialSuperAdminRecord(params: {
  uid: string;
  email: string;
  displayName?: string | null;
}): Promise<CrmUser> {
  const lower = params.email.trim().toLowerCase();
  const key = emailToKey(lower);
  const ref = doc(db, 'crmUsers', key);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const existingData = existingSnap.data() as Omit<CrmUser, 'id'>;
      await updateDoc(ref, {
        uid: params.uid,
        lastLoginAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { id: existingSnap.id, ...existingData, uid: params.uid };
    }

    const name = clip(params.displayName || 'Marti Ligando', 120);
    const payload = {
      email: lower,
      name,
      role: 'super_admin' as CrmRole,
      status: 'active' as CrmUserStatus,
      uid: params.uid,
      timezone: DEFAULT_TIMEZONE,
      themePreference: 'light' as ThemePreference,
      createdByEmail: lower,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    const createdSnap = await getDoc(ref);
    return { id: createdSnap.id, ...(createdSnap.data() as Omit<CrmUser, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `crmUsers/${key}`);
  }
}

export async function recordUserLogin(user: CrmUser, uid: string): Promise<void> {
  const ref = doc(db, 'crmUsers', user.id);
  try {
    await updateDoc(ref, {
      uid,
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.error('Could not update lastLoginAt:', err);
  }
}

export async function upsertCrmUser(
  actor: CrmActor,
  input: {
    email: string;
    name: string;
    role: CrmRole;
    status: CrmUserStatus;
    timezone?: string;
  }
): Promise<void> {
  const lower = input.email.trim().toLowerCase();
  const key = emailToKey(lower);
  const ref = doc(db, 'crmUsers', key);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        name: clip(input.name, 120),
        role: input.role,
        status: input.status,
        timezone: clip(input.timezone || DEFAULT_TIMEZONE, 64),
        updatedAt: serverTimestamp(),
      });
      await recordActivityLog(actor, {
        action: 'user_updated',
        entityType: 'crm_user',
        entityId: key,
        summary: `Updated staff account ${lower} (${input.role}, ${input.status})`,
      });
    } else {
      await setDoc(ref, {
        email: lower,
        name: clip(input.name, 120),
        role: input.role,
        status: input.status,
        uid: '',
        timezone: clip(input.timezone || DEFAULT_TIMEZONE, 64),
        themePreference: 'light' as ThemePreference,
        createdByEmail: actor.email.toLowerCase(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await recordActivityLog(actor, {
        action: 'user_created',
        entityType: 'crm_user',
        entityId: key,
        summary: `Authorized CRM user ${lower} as ${input.role}`,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `crmUsers/${key}`);
  }
}

export async function updateOwnCrmProfile(
  user: CrmUser,
  patch: {
    name?: string;
    timezone?: string;
    themePreference?: ThemePreference;
  }
): Promise<void> {
  const ref = doc(db, 'crmUsers', user.id);
  try {
    await updateDoc(ref, {
      ...(patch.name !== undefined ? { name: clip(patch.name, 120) } : {}),
      ...(patch.timezone !== undefined ? { timezone: clip(patch.timezone, 64) } : {}),
      ...(patch.themePreference !== undefined
        ? { themePreference: patch.themePreference }
        : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `crmUsers/${user.id}`);
  }
}

export async function deleteCrmUser(actor: CrmActor, target: CrmUser): Promise<void> {
  if (target.email.toLowerCase() === INITIAL_SUPER_ADMIN_EMAIL) {
    throw new Error('The initial Super Administrator account cannot be removed.');
  }
  try {
    await deleteDoc(doc(db, 'crmUsers', target.id));
    await recordActivityLog(actor, {
      action: 'user_deleted',
      entityType: 'crm_user',
      entityId: target.id,
      summary: `Removed CRM access for ${target.email}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `crmUsers/${target.id}`);
  }
}

// ============================================================================
// INQUIRIES & NOTES
// ============================================================================

export async function updateInquiry(
  actor: CrmActor,
  inquiryId: string,
  patch: {
    status?: InquiryStatus;
    assignedTo?: string;
    assignedToName?: string;
  },
  summary: string
): Promise<void> {
  const ref = doc(db, 'inquiries', inquiryId);
  try {
    await updateDoc(ref, {
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.assignedTo !== undefined ? { assignedTo: clip(patch.assignedTo, 160) } : {}),
      ...(patch.assignedToName !== undefined
        ? { assignedToName: clip(patch.assignedToName, 120) }
        : {}),
      updatedAt: serverTimestamp(),
    });
    await recordActivityLog(actor, {
      action: 'inquiry_updated',
      entityType: 'inquiry',
      entityId: inquiryId,
      summary,
    });
    if (patch.assignedTo && patch.assignedTo.toLowerCase() !== actor.email.toLowerCase()) {
      await createNotification(actor, {
        type: 'inquiry',
        title: 'Inquiry assigned to you',
        body: summary,
        link: `/admin/inquiries/${inquiryId}`,
        targetEmail: patch.assignedTo,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `inquiries/${inquiryId}`);
  }
}

export async function bulkUpdateInquiriesStatus(
  actor: CrmActor,
  inquiryIds: string[],
  status: InquiryStatus
): Promise<void> {
  if (inquiryIds.length === 0) return;
  const batch = writeBatch(db);
  for (const id of inquiryIds) {
    batch.update(doc(db, 'inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
    await recordActivityLog(actor, {
      action: 'inquiries_bulk_updated',
      entityType: 'inquiry',
      entityId: inquiryIds[0] ?? '',
      summary: `Updated ${inquiryIds.length} inquiries to status "${status}"`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'inquiries');
  }
}

export async function deleteInquiry(actor: CrmActor, inquiry: InquiryRecord): Promise<void> {
  try {
    await deleteDoc(doc(db, 'inquiries', inquiry.id));
    await recordActivityLog(actor, {
      action: 'inquiry_deleted',
      entityType: 'inquiry',
      entityId: inquiry.id,
      summary: `Deleted inquiry ${inquiry.referenceId} (${inquiry.fullName})`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `inquiries/${inquiry.id}`);
  }
}

export async function addInquiryNote(
  actor: CrmActor,
  inquiryId: string,
  body: string
): Promise<string> {
  const id = generateEntityId('inote');
  try {
    await setDoc(doc(db, 'inquiryNotes', id), {
      inquiryId,
      body: clip(body, 2000),
      authorUid: actor.uid,
      authorEmail: actor.email.toLowerCase(),
      authorName: clip(actor.name, 120) || actor.email,
      createdAt: serverTimestamp(),
    });
    await recordActivityLog(actor, {
      action: 'inquiry_note_added',
      entityType: 'inquiry',
      entityId: inquiryId,
      summary: `Added internal note on inquiry ${inquiryId}`,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `inquiryNotes/${id}`);
  }
}

export async function convertInquiryToLead(
  actor: CrmActor,
  inquiry: InquiryRecord,
  options?: {
    priority?: LeadPriority;
    assignedTo?: string;
    assignedToName?: string;
  }
): Promise<string> {
  if (inquiry.convertedLeadId) {
    return inquiry.convertedLeadId;
  }

  const leadId = generateEntityId('lead');
  const assignedTo = clip(options?.assignedTo ?? inquiry.assignedTo ?? actor.email, 160);
  const assignedToName = clip(
    options?.assignedToName ?? inquiry.assignedToName ?? actor.name,
    120
  );

  const batch = writeBatch(db);

  batch.set(doc(db, 'leads', leadId), {
    fullName: clip(inquiry.fullName, 120),
    email: clip(inquiry.email, 160),
    phone: clip(inquiry.phone, 32),
    nationality: clip(inquiry.nationality, 100),
    currentLocation: clip(inquiry.currentLocation, 120),
    service: clip(inquiry.service, 120),
    stage: 'new_lead' as LeadStage,
    priority: options?.priority ?? ('normal' as LeadPriority),
    source: clip(inquiry.leadSource, 100) || 'Direct Website',
    assignedTo,
    assignedToName,
    originalInquiryId: inquiry.id,
    consultationDate: '',
    nextFollowUpAt: '',
    lastContactAt: '',
    summary: clip(inquiry.message, 3000),
    lossReason: '',
    archived: false,
    utmSource: clip(inquiry.utmSource, 120),
    utmMedium: clip(inquiry.utmMedium, 120),
    utmCampaign: clip(inquiry.utmCampaign, 120),
    createdByUid: actor.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, 'inquiries', inquiry.id), {
    status: 'converted_to_lead' as InquiryStatus,
    convertedLeadId: leadId,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    await recordActivityLog(actor, {
      action: 'inquiry_converted_to_lead',
      entityType: 'lead',
      entityId: leadId,
      summary: `Converted inquiry ${inquiry.referenceId} (${inquiry.fullName}) into CRM lead`,
    });
    await createNotification(actor, {
      type: 'lead_converted',
      title: 'Inquiry converted to lead',
      body: `${inquiry.fullName} (${inquiry.service}) was added to the CRM pipeline.`,
      link: `/admin/leads/${leadId}`,
      targetEmail: assignedTo,
    });
    return leadId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `leads/${leadId}`);
  }
}

// ============================================================================
// LEADS, NOTES, COMMUNICATIONS & FOLLOW-UPS
// ============================================================================

export async function createManualLead(
  actor: CrmActor,
  input: {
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
    consultationDate?: string;
    summary: string;
  }
): Promise<string> {
  const id = generateEntityId('lead');
  try {
    await setDoc(doc(db, 'leads', id), {
      fullName: clip(input.fullName, 120),
      email: clip(input.email, 160).toLowerCase(),
      phone: clip(input.phone, 32),
      nationality: clip(input.nationality, 100),
      currentLocation: clip(input.currentLocation, 120),
      service: clip(input.service, 120),
      stage: input.stage,
      priority: input.priority,
      source: clip(input.source, 100) || 'Walk-In / Cebu Office',
      assignedTo: clip(input.assignedTo, 160),
      assignedToName: clip(input.assignedToName, 120),
      originalInquiryId: '',
      consultationDate: clip(input.consultationDate, 64),
      nextFollowUpAt: '',
      lastContactAt: '',
      summary: clip(input.summary, 3000),
      lossReason: '',
      archived: false,
      utmSource: '',
      utmMedium: '',
      utmCampaign: '',
      createdByUid: actor.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await recordActivityLog(actor, {
      action: 'lead_created',
      entityType: 'lead',
      entityId: id,
      summary: `Created manual lead for ${clip(input.fullName, 120)} (${clip(input.service, 80)})`,
    });
    if (input.assignedTo && input.assignedTo.toLowerCase() !== actor.email.toLowerCase()) {
      await createNotification(actor, {
        type: 'lead_assigned',
        title: 'New lead assigned to you',
        body: `${input.fullName} — ${input.service}`,
        link: `/admin/leads/${id}`,
        targetEmail: input.assignedTo,
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `leads/${id}`);
  }
}

export async function updateLeadStage(
  actor: CrmActor,
  lead: LeadRecord,
  nextStage: LeadStage,
  lossReason?: string
): Promise<void> {
  const ref = doc(db, 'leads', lead.id);
  try {
    await updateDoc(ref, {
      stage: nextStage,
      lossReason: nextStage === 'lost' ? clip(lossReason ?? lead.lossReason, 500) : lead.lossReason,
      updatedAt: serverTimestamp(),
    });
    await recordActivityLog(actor, {
      action: 'lead_stage_changed',
      entityType: 'lead',
      entityId: lead.id,
      summary: `Moved lead ${lead.fullName} from ${lead.stage} to ${nextStage}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `leads/${lead.id}`);
  }
}

export async function updateLeadProfile(
  actor: CrmActor,
  leadId: string,
  patch: Partial<
    Pick<
      LeadRecord,
      | 'fullName'
      | 'email'
      | 'phone'
      | 'nationality'
      | 'currentLocation'
      | 'service'
      | 'stage'
      | 'priority'
      | 'source'
      | 'assignedTo'
      | 'assignedToName'
      | 'consultationDate'
      | 'nextFollowUpAt'
      | 'lastContactAt'
      | 'summary'
      | 'lossReason'
      | 'archived'
    >
  >,
  summary: string
): Promise<void> {
  const ref = doc(db, 'leads', leadId);
  const sanitized: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (patch.fullName !== undefined) sanitized.fullName = clip(patch.fullName, 120);
  if (patch.email !== undefined) sanitized.email = clip(patch.email, 160).toLowerCase();
  if (patch.phone !== undefined) sanitized.phone = clip(patch.phone, 32);
  if (patch.nationality !== undefined) sanitized.nationality = clip(patch.nationality, 100);
  if (patch.currentLocation !== undefined) {
    sanitized.currentLocation = clip(patch.currentLocation, 120);
  }
  if (patch.service !== undefined) sanitized.service = clip(patch.service, 120);
  if (patch.stage !== undefined) sanitized.stage = patch.stage;
  if (patch.priority !== undefined) sanitized.priority = patch.priority;
  if (patch.source !== undefined) sanitized.source = clip(patch.source, 100);
  if (patch.assignedTo !== undefined) sanitized.assignedTo = clip(patch.assignedTo, 160);
  if (patch.assignedToName !== undefined) {
    sanitized.assignedToName = clip(patch.assignedToName, 120);
  }
  if (patch.consultationDate !== undefined) {
    sanitized.consultationDate = clip(patch.consultationDate, 64);
  }
  if (patch.nextFollowUpAt !== undefined) {
    sanitized.nextFollowUpAt = clip(patch.nextFollowUpAt, 64);
  }
  if (patch.lastContactAt !== undefined) {
    sanitized.lastContactAt = clip(patch.lastContactAt, 64);
  }
  if (patch.summary !== undefined) sanitized.summary = clip(patch.summary, 3000);
  if (patch.lossReason !== undefined) sanitized.lossReason = clip(patch.lossReason, 500);
  if (patch.archived !== undefined) sanitized.archived = Boolean(patch.archived);

  try {
    await updateDoc(ref, sanitized);
    await recordActivityLog(actor, {
      action: 'lead_updated',
      entityType: 'lead',
      entityId: leadId,
      summary,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `leads/${leadId}`);
  }
}

export async function deleteLead(actor: CrmActor, lead: LeadRecord): Promise<void> {
  try {
    await deleteDoc(doc(db, 'leads', lead.id));
    await recordActivityLog(actor, {
      action: 'lead_deleted',
      entityType: 'lead',
      entityId: lead.id,
      summary: `Deleted lead ${lead.fullName} (${lead.service})`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `leads/${lead.id}`);
  }
}

export async function addLeadNote(
  actor: CrmActor,
  leadId: string,
  body: string
): Promise<string> {
  const id = generateEntityId('lnote');
  try {
    await setDoc(doc(db, 'leadNotes', id), {
      leadId,
      body: clip(body, 2000),
      authorUid: actor.uid,
      authorEmail: actor.email.toLowerCase(),
      authorName: clip(actor.name, 120) || actor.email,
      createdAt: serverTimestamp(),
    });
    await recordActivityLog(actor, {
      action: 'lead_note_added',
      entityType: 'lead',
      entityId: leadId,
      summary: `Added internal note on lead ${leadId}`,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `leadNotes/${id}`);
  }
}

export async function logLeadCommunication(
  actor: CrmActor,
  input: {
    leadId: string;
    leadName: string;
    channel: CommunicationChannel;
    summary: string;
    outcome: string;
    communicatedAt?: string;
  }
): Promise<string> {
  const id = generateEntityId('comm');
  const communicatedAt = clip(input.communicatedAt || new Date().toISOString(), 64);

  const batch = writeBatch(db);
  batch.set(doc(db, 'communications', id), {
    leadId: input.leadId,
    channel: input.channel,
    summary: clip(input.summary, 2000),
    outcome: clip(input.outcome, 500),
    communicatedAt,
    authorUid: actor.uid,
    authorEmail: actor.email.toLowerCase(),
    authorName: clip(actor.name, 120) || actor.email,
    createdAt: serverTimestamp(),
  });

  batch.update(doc(db, 'leads', input.leadId), {
    lastContactAt: communicatedAt,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    await recordActivityLog(actor, {
      action: 'communication_logged',
      entityType: 'lead',
      entityId: input.leadId,
      summary: `Logged ${input.channel.replace('_', ' ')} with ${input.leadName}`,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `communications/${id}`);
  }
}

export async function createFollowUp(
  actor: CrmActor,
  input: {
    leadId: string;
    leadName: string;
    service: string;
    title: string;
    notes: string;
    dueAt: string;
    assignedTo: string;
    assignedToName: string;
  }
): Promise<string> {
  const id = generateEntityId('fu');
  const batch = writeBatch(db);

  batch.set(doc(db, 'followUps', id), {
    leadId: input.leadId,
    leadName: clip(input.leadName, 120),
    service: clip(input.service, 120),
    title: clip(input.title, 200),
    notes: clip(input.notes, 2000),
    dueAt: clip(input.dueAt, 64),
    assignedTo: clip(input.assignedTo, 160),
    assignedToName: clip(input.assignedToName, 120),
    status: 'pending',
    completedAt: '',
    createdByUid: actor.uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  batch.update(doc(db, 'leads', input.leadId), {
    nextFollowUpAt: clip(input.dueAt, 64),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    await recordActivityLog(actor, {
      action: 'follow_up_scheduled',
      entityType: 'follow_up',
      entityId: id,
      summary: `Scheduled follow-up "${clip(input.title, 80)}" for ${input.leadName}`,
    });
    if (input.assignedTo && input.assignedTo.toLowerCase() !== actor.email.toLowerCase()) {
      await createNotification(actor, {
        type: 'follow_up',
        title: 'Follow-up assigned to you',
        body: `${input.leadName}: ${input.title}`,
        link: `/admin/follow-ups`,
        targetEmail: input.assignedTo,
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `followUps/${id}`);
  }
}

export async function completeFollowUp(
  actor: CrmActor,
  followUp: FollowUpRecord,
  completionNotes?: string
): Promise<void> {
  const completedAt = new Date().toISOString();
  try {
    await updateDoc(doc(db, 'followUps', followUp.id), {
      status: 'completed',
      completedAt,
      notes:
        completionNotes !== undefined
          ? clip(completionNotes, 2000)
          : followUp.notes,
      updatedAt: serverTimestamp(),
    });
    await recordActivityLog(actor, {
      action: 'follow_up_completed',
      entityType: 'follow_up',
      entityId: followUp.id,
      summary: `Completed follow-up "${followUp.title}" for ${followUp.leadName}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `followUps/${followUp.id}`);
  }
}

export async function updateFollowUp(
  actor: CrmActor,
  followUp: FollowUpRecord,
  patch: {
    title?: string;
    notes?: string;
    dueAt?: string;
    assignedTo?: string;
    assignedToName?: string;
    status?: 'pending' | 'completed' | 'cancelled';
  }
): Promise<void> {
  const batch = writeBatch(db);
  const nextStatus = patch.status ?? followUp.status;
  const completedAt =
    nextStatus === 'completed'
      ? followUp.completedAt || new Date().toISOString()
      : '';

  batch.update(doc(db, 'followUps', followUp.id), {
    title: clip(patch.title ?? followUp.title, 200),
    notes: clip(patch.notes ?? followUp.notes, 2000),
    dueAt: clip(patch.dueAt ?? followUp.dueAt, 64),
    assignedTo: clip(patch.assignedTo ?? followUp.assignedTo, 160),
    assignedToName: clip(patch.assignedToName ?? followUp.assignedToName, 120),
    status: nextStatus,
    completedAt,
    updatedAt: serverTimestamp(),
  });

  if (patch.dueAt && nextStatus === 'pending') {
    batch.update(doc(db, 'leads', followUp.leadId), {
      nextFollowUpAt: clip(patch.dueAt, 64),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    await recordActivityLog(actor, {
      action: 'follow_up_updated',
      entityType: 'follow_up',
      entityId: followUp.id,
      summary: `Updated follow-up "${patch.title ?? followUp.title}" for ${followUp.leadName}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `followUps/${followUp.id}`);
  }
}

// ============================================================================
// TESTIMONIALS CMS (Atomic Sync with Public Collection)
// ============================================================================

export async function saveTestimonial(
  actor: CrmActor,
  input: {
    id?: string;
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
  }
): Promise<string> {
  const isNew = !input.id;
  const id = input.id || generateEntityId('test');
  const clampedRating = Math.min(5, Math.max(1, Math.round(input.rating)));
  const clampedOrder = Math.min(10000, Math.max(0, Math.round(input.displayOrder)));

  const batch = writeBatch(db);
  const privateRef = doc(db, 'testimonials', id);
  const publicRef = doc(db, 'publicTestimonials', id);

  if (isNew) {
    batch.set(privateRef, {
      clientName: clip(input.clientName, 120),
      service: clip(input.service, 120),
      quote: clip(input.quote, 2000),
      rating: clampedRating,
      source: clip(input.source, 80),
      reviewDate: clip(input.reviewDate, 32),
      status: input.status,
      featured: Boolean(input.featured),
      displayOrder: clampedOrder,
      photoUrl: clip(input.photoUrl, 500),
      screenshotUrl: clip(input.screenshotUrl, 500),
      consentConfirmed: Boolean(input.consentConfirmed),
      internalNotes: clip(input.internalNotes, 1000),
      createdByUid: actor.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.update(privateRef, {
      clientName: clip(input.clientName, 120),
      service: clip(input.service, 120),
      quote: clip(input.quote, 2000),
      rating: clampedRating,
      source: clip(input.source, 80),
      reviewDate: clip(input.reviewDate, 32),
      status: input.status,
      featured: Boolean(input.featured),
      displayOrder: clampedOrder,
      photoUrl: clip(input.photoUrl, 500),
      screenshotUrl: clip(input.screenshotUrl, 500),
      consentConfirmed: Boolean(input.consentConfirmed),
      internalNotes: clip(input.internalNotes, 1000),
      updatedAt: serverTimestamp(),
    });
  }

  if (input.status === 'published') {
    batch.set(publicRef, {
      clientName: clip(input.clientName, 120),
      service: clip(input.service, 120),
      quote: clip(input.quote, 2000),
      rating: clampedRating,
      source: clip(input.source, 80),
      reviewDate: clip(input.reviewDate, 32),
      featured: Boolean(input.featured),
      displayOrder: clampedOrder,
      photoUrl: clip(input.photoUrl, 500),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.delete(publicRef);
  }

  try {
    await batch.commit();
    await recordActivityLog(actor, {
      action: isNew ? 'testimonial_created' : 'testimonial_updated',
      entityType: 'testimonial',
      entityId: id,
      summary: `${isNew ? 'Created' : 'Updated'} testimonial from ${clip(input.clientName, 80)} (${input.status})`,
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `testimonials/${id}`);
  }
}

export async function deleteTestimonial(
  actor: CrmActor,
  testimonial: TestimonialRecord
): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'testimonials', testimonial.id));
  batch.delete(doc(db, 'publicTestimonials', testimonial.id));
  try {
    await batch.commit();
    await recordActivityLog(actor, {
      action: 'testimonial_deleted',
      entityType: 'testimonial',
      entityId: testimonial.id,
      summary: `Deleted testimonial from ${testimonial.clientName}`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `testimonials/${testimonial.id}`);
  }
}

/**
 * Idempotently imports the 4 existing verified Expath client testimonials into Firestore
 * without altering their wording or creating duplicates.
 */
export async function importVerifiedExpathTestimonials(actor: CrmActor): Promise<number> {
  const batch = writeBatch(db);
  let importedCount = 0;

  for (let i = 0; i < VERIFIED_TESTIMONIALS.length; i += 1) {
    const item = VERIFIED_TESTIMONIALS[i];
    const safeId = item.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const existingSnap = await getDoc(doc(db, 'testimonials', safeId));
    if (existingSnap.exists()) continue;

    batch.set(doc(db, 'testimonials', safeId), {
      clientName: item.author,
      service: item.service,
      quote: item.quote,
      rating: item.rating,
      source: item.platform,
      reviewDate: '',
      status: 'published' as TestimonialStatus,
      featured: i === 0,
      displayOrder: i + 1,
      photoUrl: '',
      screenshotUrl: item.sourceAsset,
      consentConfirmed: true,
      internalNotes: 'Imported from verified Expath Philippines official client feedback assets.',
      createdByUid: actor.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'publicTestimonials', safeId), {
      clientName: item.author,
      service: item.service,
      quote: item.quote,
      rating: item.rating,
      source: item.platform,
      reviewDate: '',
      featured: i === 0,
      displayOrder: i + 1,
      photoUrl: '',
      updatedAt: serverTimestamp(),
    });
    importedCount += 1;
  }

  if (importedCount > 0) {
    try {
      await batch.commit();
      await recordActivityLog(actor, {
        action: 'testimonials_imported',
        entityType: 'testimonial',
        entityId: 'verified_batch',
        summary: `Imported ${importedCount} verified Expath Philippines testimonials into CMS`,
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'testimonials');
    }
  }
  return importedCount;
}

export function subscribePublicTestimonials(
  onData: (items: PublicTestimonialRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const q = query(collection(db, 'publicTestimonials'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map(
        (d) => ({ id: d.id, ...(d.data() as Omit<PublicTestimonialRecord, 'id'>) })
      );
      items.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.displayOrder - b.displayOrder;
      });
      onData(items);
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

// ============================================================================
// INTEGRATIONS & SETTINGS
// ============================================================================

export async function saveGoogleSheetsPrepConfig(
  actor: CrmActor,
  input: {
    spreadsheetId?: string;
    spreadsheetTitle: string;
    status?: 'not_connected' | 'configured' | 'connected';
    lastSyncedAt?: string;
    syncInquiries: boolean;
    syncLeads: boolean;
    syncFollowUps: boolean;
    syncSummary: boolean;
    includeSensitiveFields: boolean;
  }
): Promise<void> {
  const id = 'google_sheets';
  const ref = doc(db, 'integrations', id);
  const spreadsheetId = clip(input.spreadsheetId ?? '', 160);
  const status =
    input.status ?? (spreadsheetId ? 'configured' : 'not_connected');
  try {
    await setDoc(ref, {
      provider: 'google_sheets',
      status,
      spreadsheetId,
      spreadsheetTitle: clip(input.spreadsheetTitle, 160) || 'Expath Website Inquiries',
      lastSyncedAt: clip(input.lastSyncedAt ?? '', 64),
      syncInquiries: Boolean(input.syncInquiries),
      syncLeads: Boolean(input.syncLeads),
      syncFollowUps: Boolean(input.syncFollowUps),
      syncSummary: Boolean(input.syncSummary),
      includeSensitiveFields: Boolean(input.includeSensitiveFields),
      updatedByEmail: actor.email.toLowerCase(),
      updatedAt: serverTimestamp(),
    });
    await recordActivityLog(actor, {
      action: 'integration_updated',
      entityType: 'integration',
      entityId: id,
      summary: spreadsheetId
        ? `Updated Google Sheets integration (${clip(input.spreadsheetTitle, 80)})`
        : 'Updated Google Sheets integration preferences',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `integrations/${id}`);
  }
}

export async function recordSyncJob(
  actor: CrmActor,
  input: {
    provider: 'google_sheets';
    status: 'not_connected' | 'queued' | 'completed' | 'failed';
    summary: string;
  }
): Promise<string> {
  const id = generateEntityId('sync');
  try {
    await setDoc(doc(db, 'syncJobs', id), {
      provider: clip(input.provider, 64),
      status: input.status,
      summary: clip(input.summary, 500),
      triggeredByEmail: actor.email.toLowerCase(),
      createdAt: serverTimestamp(),
    });
    await recordActivityLog(actor, {
      action: input.status === 'completed' ? 'sheets_sync_completed' : 'sheets_sync_failed',
      entityType: 'integration',
      entityId: input.provider,
      summary: clip(input.summary, 400),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `syncJobs/${id}`);
  }
}

export async function saveSystemSettings(
  actor: CrmActor,
  input: Omit<SystemSettings, 'id' | 'updatedByEmail' | 'updatedAt'>
): Promise<void> {
  const id = 'workspace';
  try {
    await setDoc(doc(db, 'settings', id), {
      defaultLeadPriority: input.defaultLeadPriority,
      defaultFollowUpDays: Math.min(90, Math.max(1, Math.round(input.defaultFollowUpDays))),
      defaultTimezone: clip(input.defaultTimezone, 64) || DEFAULT_TIMEZONE,
      leadSources: input.leadSources.slice(0, 30).map((s) => clip(s, 80)).filter(Boolean),
      inquiryRetentionDays: Math.min(3650, Math.max(30, Math.round(input.inquiryRetentionDays))),
      archiveRetentionDays: Math.min(3650, Math.max(30, Math.round(input.archiveRetentionDays))),
      updatedByEmail: actor.email.toLowerCase(),
      updatedAt: serverTimestamp(),
    });
    await recordActivityLog(actor, {
      action: 'settings_updated',
      entityType: 'settings',
      entityId: id,
      summary: 'Updated Expath CRM system settings and retention preferences',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `settings/${id}`);
  }
}

export async function fetchSystemSettings(): Promise<SystemSettings> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'workspace'));
    if (snap.exists()) {
      return { id: snap.id, ...(snap.data() as Omit<SystemSettings, 'id'>) };
    }
  } catch {
    // Return defaults if workspace settings have not yet been initialized
  }
  return {
    id: 'workspace',
    ...DEFAULT_SYSTEM_SETTINGS,
    updatedByEmail: '',
    updatedAt: null,
  };
}

// ============================================================================
// REAL-TIME WORKSPACE SUBSCRIPTIONS
// ============================================================================

export function subscribeCollection<T extends { id: string }>(
  collectionName: string,
  orderField: string,
  onData: (rows: T[]) => void,
  onError?: (err: unknown) => void,
  maxItems: number = 300
): Unsubscribe {
  const q = query(
    collection(db, collectionName),
    orderBy(orderField, 'desc'),
    limit(maxItems)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) }) as T));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export function subscribeChildRecords<T extends { id: string }>(
  collectionName: string,
  foreignKey: string,
  foreignValue: string,
  onData: (rows: T[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const q = query(
    collection(db, collectionName),
    where(foreignKey, '==', foreignValue),
    limit(150)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map(
        (d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) }) as T
      );
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function fetchAllCrmUsers(): Promise<CrmUser[]> {
  try {
    const snap = await getDocs(collection(db, 'crmUsers'));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CrmUser, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'crmUsers');
  }
}

export type {
  ActivityLogRecord,
  CommunicationRecord,
  CrmNotification,
  CrmUser,
  FollowUpRecord,
  InquiryNote,
  InquiryRecord,
  IntegrationConfig,
  LeadNote,
  LeadRecord,
  SyncJobRecord,
  TestimonialRecord,
};
