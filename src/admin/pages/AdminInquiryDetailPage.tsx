import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Compass,
  Copy,
  ExternalLink,
  Kanban,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Send,
  Trash2,
} from 'lucide-react';
import { useAdminAuth } from '../AdminAuthContext';
import { useAdminData } from '../AdminDataContext';
import {
  addInquiryNote,
  convertInquiryToLead,
  deleteInquiry,
  subscribeChildRecords,
  updateInquiry,
  type InquiryNote,
} from '../../lib/crmService';
import {
  DEFAULT_TIMEZONE,
  INQUIRY_STATUS_META,
  toMillis,
  type InquiryStatus,
} from '../../lib/crmTypes';
import { formatDateTimeInTimezone } from '../../lib/crmAnalytics';

export function AdminInquiryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { crmUser, actor, permissions } = useAdminAuth();
  const { inquiries, crmUsers } = useAdminData();
  const tz = crmUser?.timezone || DEFAULT_TIMEZONE;

  const inquiry = inquiries.find((i) => i.id === id);

  const [notes, setNotes] = useState<InquiryNote[]>([]);
  const [noteBody, setNoteBody] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [converting, setConverting] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    return subscribeChildRecords<InquiryNote>('inquiryNotes', 'inquiryId', id, (rows) => {
      setNotes(rows.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)));
    });
  }, [id]);

  // Automatically mark a "new" inquiry as "read" when opened by an active staff member
  useEffect(() => {
    if (!inquiry || !actor || inquiry.status !== 'new') return;
    void updateInquiry(
      actor,
      inquiry.id,
      { status: 'read' },
      `Marked inquiry ${inquiry.referenceId} as read`
    ).catch(() => {});
  }, [inquiry?.id, inquiry?.status, actor]);

  if (!inquiry) {
    return (
      <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-4">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Inquiry not found or still loading.
        </p>
        <Link
          to="/admin/inquiries"
          className="inline-flex items-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
        >
          <ArrowLeft size={14} />
          <span>Back to Inquiries</span>
        </Link>
      </div>
    );
  }

  const copyValue = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(key);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  const handleStatusChange = async (nextStatus: InquiryStatus) => {
    if (!actor || nextStatus === 'converted_to_lead') return;
    setActionError(null);
    try {
      await updateInquiry(
        actor,
        inquiry.id,
        { status: nextStatus },
        `Updated inquiry ${inquiry.referenceId} status to ${nextStatus}`
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update status.');
    }
  };

  const handleAssigneeChange = async (email: string) => {
    if (!actor) return;
    const match = crmUsers.find((u) => u.email.toLowerCase() === email.toLowerCase());
    setActionError(null);
    try {
      await updateInquiry(
        actor,
        inquiry.id,
        { assignedTo: match?.email || '', assignedToName: match?.name || '' },
        match
          ? `Assigned inquiry ${inquiry.referenceId} to ${match.name}`
          : `Unassigned inquiry ${inquiry.referenceId}`
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update assignment.');
    }
  };

  const handleConvert = async () => {
    if (!actor || inquiry.convertedLeadId) return;
    setConverting(true);
    setActionError(null);
    try {
      const leadId = await convertInquiryToLead(actor, inquiry);
      navigate(`/admin/leads/${leadId}`);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to convert inquiry to lead.'
      );
    } finally {
      setConverting(false);
    }
  };

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor || !noteBody.trim()) return;
    setSavingNote(true);
    setActionError(null);
    try {
      await addInquiryNote(actor, inquiry.id, noteBody);
      setNoteBody('');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save note.');
    } finally {
      setSavingNote(false);
    }
  };

  const handleDelete = async () => {
    if (!actor || !permissions.canDeleteRecords) return;
    try {
      await deleteInquiry(actor, inquiry);
      navigate('/admin/inquiries', { replace: true });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete inquiry.');
    }
  };

  const sanitizedWhatsapp = inquiry.phone.replace(/[^\d]/g, '');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/admin/inquiries"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#101C34] dark:hover:text-white"
        >
          <ArrowLeft size={14} />
          <span>Back to Inquiries</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {inquiry.convertedLeadId ? (
            <Link
              to={`/admin/leads/${inquiry.convertedLeadId}`}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
            >
              <Kanban size={14} />
              <span>View Linked Lead</span>
              <ExternalLink size={12} />
            </Link>
          ) : (
            <button
              type="button"
              disabled={converting}
              onClick={() => void handleConvert()}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:hover:bg-[#E0B200] text-white dark:text-[#101C34] text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {converting ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Kanban size={14} />
              )}
              <span>Convert to CRM Lead</span>
            </button>
          )}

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

      {actionError ? (
        <div
          role="alert"
          className="p-3.5 rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs"
        >
          {actionError}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Message & Internal Notes */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <p className="text-xs font-mono text-slate-400">{inquiry.referenceId}</p>
                <h2 className="text-xl font-semibold text-[#101C34] dark:text-white mt-0.5">
                  {inquiry.fullName}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  {inquiry.service}
                </p>
              </div>
              <span
                className={`px-2.5 py-1 text-xs font-medium rounded-md border ${
                  INQUIRY_STATUS_META[inquiry.status].badgeClass
                }`}
              >
                {INQUIRY_STATUS_META[inquiry.status].label}
              </span>
            </div>

            {/* Direct Contact Links */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`mailto:${inquiry.email}?subject=${encodeURIComponent(
                  `Expath Philippines — ${inquiry.service} (${inquiry.referenceId})`
                )}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Mail size={13} />
                <span>{inquiry.email}</span>
              </a>
              <button
                type="button"
                onClick={() => void copyValue('email', inquiry.email)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                {copiedField === 'email' ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedField === 'email' ? 'Copied' : 'Copy'}</span>
              </button>

              {inquiry.phone ? (
                <>
                  <a
                    href={`tel:${inquiry.phone}`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Phone size={13} />
                    <span>{inquiry.phone}</span>
                  </a>
                  {sanitizedWhatsapp.length >= 7 ? (
                    <a
                      href={`https://wa.me/${sanitizedWhatsapp}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-xs font-medium hover:bg-emerald-100/70"
                    >
                      <MessageSquare size={13} />
                      <span>WhatsApp</span>
                    </a>
                  ) : null}
                </>
              ) : null}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Client Message
              </p>
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                {inquiry.message}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <p className="text-slate-400">Nationality</p>
                <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                  {inquiry.nationality || 'Not provided'}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Current Location</p>
                <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                  {inquiry.currentLocation || 'Not provided'}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Submitted At</p>
                <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                  {formatDateTimeInTimezone(toMillis(inquiry.createdAt), tz)}
                </p>
              </div>
            </div>
          </div>

          {/* Visa Finder Assessment Context (shown only for /visa-finder inquiries) */}
          {inquiry.visaFinder ? (
            <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3.5">
                <div className="flex items-center gap-2">
                  <Compass
                    size={16}
                    className="text-[#101C34] dark:text-[#F5C400]"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-[#101C34] dark:text-white">
                    Visa Finder Qualification Context
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  v{inquiry.visaFinder.questionnaireVersion}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="text-slate-400">Explored Purpose</p>
                  <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                    {inquiry.visaFinder.selectedPurposeLabel}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">Suggested Pathway</p>
                  <p className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                    {inquiry.visaFinder.recommendedService ||
                      'Individualized Consultation Recommended'}
                  </p>
                </div>
              </div>

              {inquiry.visaFinder.recommendationRationale ? (
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Why Suggested
                  </p>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {inquiry.visaFinder.recommendationRationale}
                  </p>
                </div>
              ) : null}

              {inquiry.visaFinder.alternativeServices.length > 0 ? (
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Alternative Services Shown
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    {inquiry.visaFinder.alternativeServices.join(' · ')}
                  </p>
                </div>
              ) : null}

              {inquiry.visaFinder.assessmentFlags.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Assessment Flags &amp; Review Considerations
                  </p>
                  <ul className="flex flex-wrap gap-1.5">
                    {inquiry.visaFinder.assessmentFlags.map((flag) => (
                      <li
                        key={flag}
                        className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-[11px] font-medium text-amber-800 dark:text-amber-300"
                      >
                        {flag.replace(/_/g, ' ')}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Applicant Circumstances Shared
                </p>
                {inquiry.visaFinder.answersShared &&
                inquiry.visaFinder.submittedAnswers.length > 0 ? (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {inquiry.visaFinder.submittedAnswers.map((entry, idx) => {
                      const sepIdx = entry.indexOf(': ');
                      const qLabel =
                        sepIdx > 0 ? entry.slice(0, sepIdx) : `Response ${idx + 1}`;
                      const aLabel =
                        sepIdx > 0 ? entry.slice(sepIdx + 2) : entry;
                      return (
                        <div
                          key={`${qLabel}-${idx}`}
                          className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800"
                        >
                          <dt className="text-slate-400">{qLabel}</dt>
                          <dd className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                            {aLabel}
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Visitor chose not to attach individual questionnaire answers.
                  </p>
                )}
              </div>
            </div>
          ) : null}

          {/* Internal Staff Notes */}
          <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-sm font-semibold text-[#101C34] dark:text-white">
              Internal Staff Notes ({notes.length})
            </h3>

            <form onSubmit={handleAddNote} className="space-y-2.5">
              <textarea
                rows={3}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Add private consultation notes for the Expath team..."
                className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm focus:bg-white dark:focus:bg-slate-950 focus:border-[#101C34] focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingNote || !noteBody.trim()}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
                >
                  {savingNote ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                  <span>Save Note</span>
                </button>
              </div>
            </form>

            {notes.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                No internal notes yet.
              </p>
            ) : (
              <div className="space-y-3 pt-2">
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 space-y-1.5"
                  >
                    <p className="text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                      {n.body}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {n.authorName} · {formatDateTimeInTimezone(toMillis(n.createdAt), tz)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Controls & Marketing Attribution */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-semibold text-[#101C34] dark:text-white">
              Inquiry Management
            </h3>

            <div>
              <label
                htmlFor="inq-status"
                className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Status
              </label>
              <select
                id="inq-status"
                value={inquiry.status}
                disabled={inquiry.status === 'converted_to_lead'}
                onChange={(e) => void handleStatusChange(e.target.value as InquiryStatus)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              >
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="responded">Responded</option>
                {inquiry.status === 'converted_to_lead' ? (
                  <option value="converted_to_lead">Converted to Lead</option>
                ) : null}
                <option value="archived">Archived</option>
                <option value="spam">Spam</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="inq-assignee"
                className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5"
              >
                Assigned Staff
              </label>
              <select
                id="inq-assignee"
                value={inquiry.assignedTo}
                onChange={(e) => void handleAssigneeChange(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              >
                <option value="">Unassigned</option>
                {crmUsers
                  .filter((u) => u.status === 'active')
                  .map((u) => (
                    <option key={u.id} value={u.email}>
                      {u.name} ({u.email})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#101C34] dark:text-white">
              Source & Attribution
            </h3>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-400">Lead Source</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-200 text-right">
                  {inquiry.leadSource || 'Direct Website'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-400">Submission Page</dt>
                <dd className="font-mono text-[11px] text-slate-700 dark:text-slate-300 text-right truncate max-w-[190px]">
                  {inquiry.submissionPage || '/'}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-400">Landing Page</dt>
                <dd className="font-mono text-[11px] text-slate-700 dark:text-slate-300 text-right truncate max-w-[190px]">
                  {inquiry.landingPage || '/'}
                </dd>
              </div>
              {inquiry.referringUrl ? (
                <div>
                  <dt className="text-slate-400">Referrer</dt>
                  <dd className="text-[11px] text-slate-600 dark:text-slate-300 break-all mt-0.5">
                    {inquiry.referringUrl}
                  </dd>
                </div>
              ) : null}
              {inquiry.utmSource || inquiry.utmMedium || inquiry.utmCampaign ? (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    UTM Parameters
                  </p>
                  {inquiry.utmSource ? (
                    <p>
                      <span className="text-slate-400">source:</span> {inquiry.utmSource}
                    </p>
                  ) : null}
                  {inquiry.utmMedium ? (
                    <p>
                      <span className="text-slate-400">medium:</span> {inquiry.utmMedium}
                    </p>
                  ) : null}
                  {inquiry.utmCampaign ? (
                    <p>
                      <span className="text-slate-400">campaign:</span> {inquiry.utmCampaign}
                    </p>
                  ) : null}
                  {inquiry.utmContent ? (
                    <p>
                      <span className="text-slate-400">content:</span> {inquiry.utmContent}
                    </p>
                  ) : null}
                  {inquiry.utmTerm ? (
                    <p>
                      <span className="text-slate-400">term:</span> {inquiry.utmTerm}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      </div>

      {/* Super Admin Delete Confirmation Modal */}
      {confirmDelete ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setConfirmDelete(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm inquiry deletion"
            className="relative z-10 w-full max-w-md bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-xl p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-semibold text-[#101C34] dark:text-white">
              Permanently delete inquiry?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              This removes inquiry <span className="font-mono">{inquiry.referenceId}</span> from{' '}
              {inquiry.fullName}. For routine cleanup, archiving is recommended instead of
              permanent deletion.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleDelete()}
                className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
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
