import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Archive,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import { useAdminAuth } from '../AdminAuthContext';
import { useAdminData } from '../AdminDataContext';
import {
  addLeadNote,
  completeFollowUp,
  createFollowUp,
  deleteLead,
  logLeadCommunication,
  subscribeChildRecords,
  updateLeadProfile,
  type CommunicationRecord,
  type LeadNote,
} from '../../lib/crmService';
import {
  COMMUNICATION_CHANNEL_LABELS,
  DEFAULT_TIMEZONE,
  LEAD_PRIORITY_META,
  LEAD_STAGE_MAP,
  LEAD_STAGES,
  toMillis,
  type CommunicationChannel,
  type LeadPriority,
  type LeadStage,
} from '../../lib/crmTypes';
import { formatDateTimeInTimezone } from '../../lib/crmAnalytics';
import { CONSULTATION_SERVICE_OPTIONS } from '../../lib/formValidation';

export function AdminLeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { crmUser, actor, permissions } = useAdminAuth();
  const { leads, followUps, crmUsers } = useAdminData();
  const tz = crmUser?.timezone || DEFAULT_TIMEZONE;

  const lead = leads.find((l) => l.id === id);
  const leadFollowUps = useMemo(
    () =>
      followUps
        .filter((f) => f.leadId === id)
        .sort((a, b) => Date.parse(a.dueAt) - Date.parse(b.dueAt)),
    [followUps, id]
  );

  const [notes, setNotes] = useState<LeadNote[]>([]);
  const [comms, setComms] = useState<CommunicationRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'timeline' | 'communications' | 'notes' | 'followups'>(
    'timeline'
  );

  const [editMode, setEditMode] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    nationality: '',
    currentLocation: '',
    service: '',
    stage: 'new_lead' as LeadStage,
    priority: 'normal' as LeadPriority,
    assignedTo: '',
    consultationDate: '',
    summary: '',
    lossReason: '',
  });

  const [noteBody, setNoteBody] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const [commForm, setCommForm] = useState({
    channel: 'email' as CommunicationChannel,
    summary: '',
    outcome: '',
  });
  const [savingComm, setSavingComm] = useState(false);

  const [fuForm, setFuForm] = useState({
    title: '',
    dueAt: '',
    notes: '',
    assignedTo: crmUser?.email || '',
  });
  const [savingFu, setSavingFu] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!lead) return;
    setProfileForm({
      fullName: lead.fullName,
      email: lead.email,
      phone: lead.phone,
      nationality: lead.nationality,
      currentLocation: lead.currentLocation,
      service: lead.service,
      stage: lead.stage,
      priority: lead.priority,
      assignedTo: lead.assignedTo,
      consultationDate: lead.consultationDate,
      summary: lead.summary,
      lossReason: lead.lossReason,
    });
  }, [lead]);

  useEffect(() => {
    if (!id) return;
    const unsubNotes = subscribeChildRecords<LeadNote>('leadNotes', 'leadId', id, (rows) => {
      setNotes(rows.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)));
    });
    const unsubComms = subscribeChildRecords<CommunicationRecord>(
      'communications',
      'leadId',
      id,
      (rows) => {
        setComms(rows.sort((a, b) => Date.parse(b.communicatedAt) - Date.parse(a.communicatedAt)));
      }
    );
    return () => {
      unsubNotes();
      unsubComms();
    };
  }, [id]);

  const timelineItems = useMemo(() => {
    const items: {
      id: string;
      kind: 'communication' | 'note' | 'followup';
      timestamp: number;
      title: string;
      body: string;
      meta: string;
    }[] = [];

    comms.forEach((c) =>
      items.push({
        id: `c-${c.id}`,
        kind: 'communication',
        timestamp: Date.parse(c.communicatedAt) || toMillis(c.createdAt),
        title: `${COMMUNICATION_CHANNEL_LABELS[c.channel]} logged`,
        body: c.summary + (c.outcome ? `\nOutcome: ${c.outcome}` : ''),
        meta: c.authorName,
      })
    );
    notes.forEach((n) =>
      items.push({
        id: `n-${n.id}`,
        kind: 'note',
        timestamp: toMillis(n.createdAt),
        title: 'Internal note',
        body: n.body,
        meta: n.authorName,
      })
    );
    leadFollowUps.forEach((f) =>
      items.push({
        id: `f-${f.id}`,
        kind: 'followup',
        timestamp: Date.parse(f.dueAt) || toMillis(f.createdAt),
        title: `Follow-up (${f.status}): ${f.title}`,
        body: f.notes || 'Scheduled task',
        meta: f.assignedToName || f.assignedTo || 'Unassigned',
      })
    );

    return items.sort((a, b) => b.timestamp - a.timestamp);
  }, [comms, notes, leadFollowUps]);

  if (!lead) {
    return (
      <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-4">
        <p className="text-sm font-medium">Lead not found or still loading.</p>
        <Link
          to="/admin/leads"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
        >
          <ArrowLeft size={14} />
          <span>Back to Leads</span>
        </Link>
      </div>
    );
  }

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    setSavingProfile(true);
    try {
      const assignee = crmUsers.find(
        (u) => u.email.toLowerCase() === profileForm.assignedTo.toLowerCase()
      );
      await updateLeadProfile(
        actor,
        lead.id,
        {
          ...profileForm,
          assignedTo: assignee?.email || '',
          assignedToName: assignee?.name || '',
        },
        `Updated lead profile for ${profileForm.fullName}`
      );
      setEditMode(false);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor || !noteBody.trim()) return;
    setSavingNote(true);
    try {
      await addLeadNote(actor, lead.id, noteBody);
      setNoteBody('');
    } finally {
      setSavingNote(false);
    }
  };

  const handleLogComm = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor || !commForm.summary.trim()) return;
    setSavingComm(true);
    try {
      await logLeadCommunication(actor, {
        leadId: lead.id,
        leadName: lead.fullName,
        channel: commForm.channel,
        summary: commForm.summary,
        outcome: commForm.outcome,
      });
      setCommForm({ channel: 'email', summary: '', outcome: '' });
    } finally {
      setSavingComm(false);
    }
  };

  const handleCreateFollowUp = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor || !fuForm.title.trim() || !fuForm.dueAt) return;
    setSavingFu(true);
    try {
      const assignee = crmUsers.find(
        (u) => u.email.toLowerCase() === fuForm.assignedTo.toLowerCase()
      );
      await createFollowUp(actor, {
        leadId: lead.id,
        leadName: lead.fullName,
        service: lead.service,
        title: fuForm.title,
        notes: fuForm.notes,
        dueAt: new Date(fuForm.dueAt).toISOString(),
        assignedTo: assignee?.email || actor.email,
        assignedToName: assignee?.name || actor.name,
      });
      setFuForm({ title: '', dueAt: '', notes: '', assignedTo: crmUser?.email || '' });
    } finally {
      setSavingFu(false);
    }
  };

  const whatsappDigits = lead.phone.replace(/[^\d]/g, '');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/leads"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#101C34] dark:hover:text-white"
        >
          <ArrowLeft size={14} />
          <span>Back to Leads & Pipeline</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {lead.originalInquiryId ? (
            <Link
              to={`/admin/inquiries/${lead.originalInquiryId}`}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101828] text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <span>Original Inquiry</span>
              <ExternalLink size={12} />
            </Link>
          ) : null}

          <button
            type="button"
            onClick={() =>
              actor &&
              void updateLeadProfile(
                actor,
                lead.id,
                { archived: !lead.archived },
                lead.archived ? `Unarchived lead ${lead.fullName}` : `Archived lead ${lead.fullName}`
              )
            }
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101828] text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Archive size={14} />
            <span>{lead.archived ? 'Restore' : 'Archive'}</span>
          </button>

          {permissions.canDeleteRecords ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-medium cursor-pointer"
            >
              <Trash2 size={14} />
              <span>Delete</span>
            </button>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Editable Lead Profile */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-[#101C34] dark:text-white">
                  {lead.fullName}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lead.service}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditMode((m) => !m)}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                {editMode ? 'Cancel' : 'Edit'}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <span
                className={`px-2 py-0.5 text-[11px] font-medium rounded border ${
                  LEAD_STAGE_MAP[lead.stage].badgeClass
                }`}
              >
                {LEAD_STAGE_MAP[lead.stage].label}
              </span>
              <span
                className={`px-2 py-0.5 text-[11px] font-medium rounded border ${
                  LEAD_PRIORITY_META[lead.priority].badgeClass
                }`}
              >
                {LEAD_PRIORITY_META[lead.priority].label} Priority
              </span>
            </div>

            {/* Direct Contact Shortcuts */}
            <div className="flex flex-wrap gap-2 pt-1">
              {lead.email ? (
                <a
                  href={`mailto:${lead.email}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Mail size={12} />
                  <span>Email</span>
                </a>
              ) : null}
              {lead.phone ? (
                <a
                  href={`tel:${lead.phone}`}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Phone size={12} />
                  <span>Call</span>
                </a>
              ) : null}
              {whatsappDigits.length >= 7 ? (
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs"
                >
                  <MessageSquare size={12} />
                  <span>WhatsApp</span>
                </a>
              ) : null}
            </div>

            {editMode ? (
              <form onSubmit={handleSaveProfile} className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Full Name</label>
                  <input
                    required
                    value={profileForm.fullName}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, fullName: e.target.value }))
                    }
                    className="w-full h-8 px-2.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Email</label>
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))}
                    className="w-full h-8 px-2.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Phone / WhatsApp</label>
                  <input
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                    className="w-full h-8 px-2.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Nationality</label>
                    <input
                      value={profileForm.nationality}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, nationality: e.target.value }))
                      }
                      className="w-full h-8 px-2.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Location</label>
                    <input
                      value={profileForm.currentLocation}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, currentLocation: e.target.value }))
                      }
                      className="w-full h-8 px-2.5 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Visa Service</label>
                  <select
                    value={profileForm.service}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, service: e.target.value }))
                    }
                    className="w-full h-8 px-2 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    {CONSULTATION_SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Stage</label>
                    <select
                      value={profileForm.stage}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, stage: e.target.value as LeadStage }))
                      }
                      className="w-full h-8 px-2 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      {LEAD_STAGES.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-500 mb-1">Priority</label>
                    <select
                      value={profileForm.priority}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          priority: e.target.value as LeadPriority,
                        }))
                      }
                      className="w-full h-8 px-2 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      <option value="low">Low</option>
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Assigned Staff</label>
                  <select
                    value={profileForm.assignedTo}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, assignedTo: e.target.value }))
                    }
                    className="w-full h-8 px-2 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="">Unassigned</option>
                    {crmUsers
                      .filter((u) => u.status === 'active')
                      .map((u) => (
                        <option key={u.id} value={u.email}>
                          {u.name}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">
                    Consultation Date/Time
                  </label>
                  <input
                    type="datetime-local"
                    value={
                      profileForm.consultationDate
                        ? profileForm.consultationDate.slice(0, 16)
                        : ''
                    }
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        consultationDate: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : '',
                      }))
                    }
                    className="w-full h-8 px-2 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-1">Case Summary</label>
                  <textarea
                    rows={3}
                    value={profileForm.summary}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, summary: e.target.value }))
                    }
                    className="w-full p-2 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="w-full h-9 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {savingProfile ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  <span>Save Changes</span>
                </button>
              </form>
            ) : (
              <dl className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Email</dt>
                  <dd className="font-medium text-right break-all">{lead.email || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Phone</dt>
                  <dd className="font-medium text-right">{lead.phone || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Nationality</dt>
                  <dd className="font-medium text-right">{lead.nationality || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Location</dt>
                  <dd className="font-medium text-right">{lead.currentLocation || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Assigned Staff</dt>
                  <dd className="font-medium text-right">
                    {lead.assignedToName || lead.assignedTo || 'Unassigned'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Source</dt>
                  <dd className="font-medium text-right">{lead.source || '—'}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Consultation</dt>
                  <dd className="font-medium text-right">
                    {lead.consultationDate
                      ? formatDateTimeInTimezone(lead.consultationDate, tz)
                      : 'Not scheduled'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-400">Last Contact</dt>
                  <dd className="font-medium text-right">
                    {lead.lastContactAt
                      ? formatDateTimeInTimezone(lead.lastContactAt, tz)
                      : 'No logged contact'}
                  </dd>
                </div>
                {lead.summary ? (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <dt className="text-slate-400 mb-1">Summary</dt>
                    <dd className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                      {lead.summary}
                    </dd>
                  </div>
                ) : null}
              </dl>
            )}
          </div>
        </div>

        {/* Right 2 Columns: Activity Tabs, Communications, Follow-ups, Notes */}
        <div className="lg:col-span-2 space-y-5">
          <div className="flex flex-wrap gap-1.5 bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-1.5">
            {(
              [
                ['timeline', `Timeline (${timelineItems.length})`],
                ['communications', `Communications (${comms.length})`],
                ['followups', `Follow-ups (${leadFollowUps.length})`],
                ['notes', `Notes (${notes.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                  activeTab === key
                    ? 'bg-[#101C34] text-white dark:bg-[#F5C400] dark:text-[#101C34]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'timeline' ? (
            <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <h3 className="text-sm font-semibold text-[#101C34] dark:text-white">
                Chronological Case Timeline
              </h3>
              {timelineItems.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  Log a communication, internal note, or follow-up to build this client’s timeline.
                </p>
              ) : (
                <div className="space-y-4">
                  {timelineItems.map((item) => (
                    <div
                      key={item.id}
                      className="pl-4 border-l-2 border-slate-200 dark:border-slate-700 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[#101C34] dark:text-white">
                          {item.title}
                        </p>
                        <span className="text-[11px] text-slate-400">
                          {formatDateTimeInTimezone(item.timestamp, tz)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
                        {item.body}
                      </p>
                      <p className="text-[11px] text-slate-400">By {item.meta}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {activeTab === 'communications' ? (
            <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <form onSubmit={handleLogComm} className="space-y-3 pb-5 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-sm font-semibold text-[#101C34] dark:text-white">
                  Log Communication
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    aria-label="Communication channel"
                    value={commForm.channel}
                    onChange={(e) =>
                      setCommForm((c) => ({
                        ...c,
                        channel: e.target.value as CommunicationChannel,
                      }))
                    }
                    className="h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    {Object.entries(COMMUNICATION_CHANNEL_LABELS).map(([k, lbl]) => (
                      <option key={k} value={k}>
                        {lbl}
                      </option>
                    ))}
                  </select>
                  <input
                    value={commForm.outcome}
                    onChange={(e) => setCommForm((c) => ({ ...c, outcome: e.target.value }))}
                    placeholder="Outcome (e.g., Sent SRRV checklist)"
                    className="h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={commForm.summary}
                  onChange={(e) => setCommForm((c) => ({ ...c, summary: e.target.value }))}
                  placeholder="Summary of call, email, WhatsApp message, or consultation..."
                  className="w-full p-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingComm || !commForm.summary.trim()}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
                  >
                    {savingComm ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
                    <span>Log Touchpoint</span>
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {comms.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">
                    No communications logged yet.
                  </p>
                ) : (
                  comms.map((c) => (
                    <div
                      key={c.id}
                      className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#101C34] dark:text-white">
                          {COMMUNICATION_CHANNEL_LABELS[c.channel]}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {formatDateTimeInTimezone(c.communicatedAt, tz)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                        {c.summary}
                      </p>
                      {c.outcome ? (
                        <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                          Outcome: {c.outcome}
                        </p>
                      ) : null}
                      <p className="text-[11px] text-slate-400">Logged by {c.authorName}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}

          {activeTab === 'followups' ? (
            <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <form
                onSubmit={handleCreateFollowUp}
                className="space-y-3 pb-5 border-b border-slate-100 dark:border-slate-800"
              >
                <h3 className="text-sm font-semibold text-[#101C34] dark:text-white">
                  Schedule Follow-up
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={fuForm.title}
                    onChange={(e) => setFuForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="Task (e.g., Check NBI & apostille status)"
                    className="h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                  <input
                    type="datetime-local"
                    required
                    value={fuForm.dueAt}
                    onChange={(e) => setFuForm((f) => ({ ...f, dueAt: e.target.value }))}
                    className="h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    aria-label="Assign follow-up"
                    value={fuForm.assignedTo}
                    onChange={(e) =>
                      setFuForm((f) => ({ ...f, assignedTo: e.target.value }))
                    }
                    className="h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    {crmUsers
                      .filter((u) => u.status === 'active')
                      .map((u) => (
                        <option key={u.id} value={u.email}>
                          {u.name}
                        </option>
                      ))}
                  </select>
                  <input
                    value={fuForm.notes}
                    onChange={(e) => setFuForm((f) => ({ ...f, notes: e.target.value }))}
                    placeholder="Optional preparation notes"
                    className="h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingFu || !fuForm.title.trim() || !fuForm.dueAt}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
                  >
                    {savingFu ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <CalendarClock size={13} />
                    )}
                    <span>Schedule Follow-up</span>
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {leadFollowUps.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">
                    No follow-ups scheduled for this lead.
                  </p>
                ) : (
                  leadFollowUps.map((fu) => (
                    <div
                      key={fu.id}
                      className="p-3.5 rounded-lg border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-semibold ${
                            fu.status === 'completed'
                              ? 'line-through text-slate-400'
                              : 'text-[#101C34] dark:text-white'
                          }`}
                        >
                          {fu.title}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Due {formatDateTimeInTimezone(fu.dueAt, tz)} ·{' '}
                          {fu.assignedToName || fu.assignedTo}
                        </p>
                      </div>
                      {fu.status === 'pending' && actor ? (
                        <button
                          type="button"
                          onClick={() => void completeFollowUp(actor, fu)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-medium cursor-pointer shrink-0"
                        >
                          <CheckCircle2 size={13} />
                          <span>Complete</span>
                        </button>
                      ) : (
                        <span className="text-[11px] font-medium text-slate-400 capitalize">
                          {fu.status}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : null}

          {activeTab === 'notes' ? (
            <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
              <form onSubmit={handleAddNote} className="space-y-2.5">
                <textarea
                  rows={3}
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="Add an internal case note..."
                  className="w-full p-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingNote || !noteBody.trim()}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
                  >
                    {savingNote ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                    <span>Add Note</span>
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 space-y-1"
                  >
                    <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                      {n.body}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {n.authorName} · {formatDateTimeInTimezone(toMillis(n.createdAt), tz)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {confirmDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setConfirmDelete(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm lead deletion"
            className="relative z-10 w-full max-w-md bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-xl p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-semibold text-[#101C34] dark:text-white">
              Permanently delete lead?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              This permanently removes {lead.fullName} from the CRM pipeline. Archiving is
              recommended for historical retention.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  actor &&
                  void deleteLead(actor, lead).then(() =>
                    navigate('/admin/leads', { replace: true })
                  )
                }
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
