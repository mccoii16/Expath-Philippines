import { useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  DownloadCloud,
  Edit3,
  Eye,
  Loader2,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../AdminAuthContext';
import { useAdminData } from '../AdminDataContext';
import {
  deleteTestimonial,
  importVerifiedExpathTestimonials,
  saveTestimonial,
} from '../../lib/crmService';
import type { TestimonialRecord, TestimonialStatus } from '../../lib/crmTypes';
import { VERIFIED_TESTIMONIALS } from '../../data/brand';

const EMPTY_FORM = {
  id: '' as string | undefined,
  clientName: '',
  service: 'SRRV (Special Resident Retiree Visa)',
  quote: '',
  rating: 5,
  source: 'Facebook',
  reviewDate: '',
  status: 'draft' as TestimonialStatus,
  featured: false,
  displayOrder: 1,
  photoUrl: '',
  screenshotUrl: '',
  consentConfirmed: true,
  internalNotes: '',
};

export function AdminTestimonialsPage() {
  const { actor, permissions } = useAdminAuth();
  const { testimonials, loading } = useAdminData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [statusFilter, setStatusFilter] = useState<'all' | TestimonialStatus>('all');
  const [search, setSearch] = useState('');
  const [editorOpen, setEditorOpen] = useState(searchParams.get('new') === '1');
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TestimonialRecord | null>(null);

  const sorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    return testimonials
      .filter((t) => {
        if (statusFilter !== 'all' && t.status !== statusFilter) return false;
        if (!q) return true;
        return (
          t.clientName.toLowerCase().includes(q) ||
          t.service.toLowerCase().includes(q) ||
          t.quote.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
        return a.clientName.localeCompare(b.clientName);
      });
  }, [testimonials, statusFilter, search]);

  const missingVerifiedCount = useMemo(() => {
    const existingIds = new Set(testimonials.map((t) => t.id));
    return VERIFIED_TESTIMONIALS.filter(
      (v) => !existingIds.has(v.id.replace(/[^a-zA-Z0-9_-]/g, '_'))
    ).length;
  }, [testimonials]);

  const openCreate = () => {
    setForm({
      ...EMPTY_FORM,
      id: undefined,
      displayOrder: testimonials.length + 1,
      status: permissions.canPublishTestimonials ? 'draft' : 'draft',
    });
    setEditorOpen(true);
  };

  const openEdit = (t: TestimonialRecord) => {
    setForm({
      id: t.id,
      clientName: t.clientName,
      service: t.service,
      quote: t.quote,
      rating: t.rating,
      source: t.source,
      reviewDate: t.reviewDate,
      status: t.status,
      featured: t.featured,
      displayOrder: t.displayOrder,
      photoUrl: t.photoUrl,
      screenshotUrl: t.screenshotUrl,
      consentConfirmed: t.consentConfirmed,
      internalNotes: t.internalNotes,
    });
    setEditorOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    setSaving(true);
    try {
      const effectiveStatus: TestimonialStatus = permissions.canPublishTestimonials
        ? form.status
        : 'draft';
      await saveTestimonial(actor, {
        ...form,
        status: effectiveStatus,
      });
      setEditorOpen(false);
      if (searchParams.get('new')) {
        searchParams.delete('new');
        setSearchParams(searchParams, { replace: true });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggleStatus = async (
    t: TestimonialRecord,
    nextStatus: TestimonialStatus
  ) => {
    if (!actor || !permissions.canPublishTestimonials) return;
    await saveTestimonial(actor, { ...t, status: nextStatus });
  };

  const handleQuickToggleFeatured = async (t: TestimonialRecord) => {
    if (!actor || !permissions.canEditTestimonials) return;
    await saveTestimonial(actor, { ...t, featured: !t.featured });
  };

  const handleReorder = async (index: number, delta: -1 | 1) => {
    if (!actor || !permissions.canEditTestimonials) return;
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;
    const current = sorted[index];
    const swap = sorted[targetIdx];
    await Promise.all([
      saveTestimonial(actor, { ...current, displayOrder: swap.displayOrder }),
      saveTestimonial(actor, { ...swap, displayOrder: current.displayOrder }),
    ]);
  };

  const handleImportVerified = async () => {
    if (!actor || !permissions.canPublishTestimonials) return;
    setImporting(true);
    setImportNotice(null);
    try {
      const count = await importVerifiedExpathTestimonials(actor);
      setImportNotice(
        count > 0
          ? `Imported ${count} verified Expath Philippines testimonials and synced to the public website.`
          : 'All 4 verified Expath testimonials are already in the CMS.'
      );
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'published', 'draft', 'archived'] as const).map((st) => {
            const count =
              st === 'all'
                ? testimonials.length
                : testimonials.filter((t) => t.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#101C34] text-white dark:bg-[#F5C400] dark:text-[#101C34]'
                    : 'bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {st} <span className="ml-1 opacity-70 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {permissions.canPublishTestimonials && missingVerifiedCount > 0 ? (
            <button
              type="button"
              disabled={importing}
              onClick={() => void handleImportVerified()}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 text-xs font-semibold cursor-pointer"
            >
              {importing ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <DownloadCloud size={14} />
              )}
              <span>Import {missingVerifiedCount} Verified Expath Testimonials</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus size={14} />
            <span>{permissions.canPublishTestimonials ? 'Add Testimonial' : 'Submit Draft'}</span>
          </button>
        </div>
      </div>

      {importNotice ? (
        <div
          role="status"
          className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs flex items-center gap-2"
        >
          <CheckCircle2 size={15} />
          <span>{importNotice}</span>
        </div>
      ) : null}

      {!permissions.canPublishTestimonials ? (
        <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-600 dark:text-slate-300">
          You have view and draft submission access. Only Admins and Super Admins can publish,
          edit, reorder, or remove live website testimonials.
        </div>
      ) : null}

      <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search testimonials by client name, visa service, or quote..."
          className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
        />
      </div>

      {/* Testimonials List */}
      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">Loading testimonials...</div>
      ) : sorted.length === 0 ? (
        <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-2">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            No testimonials stored in Firestore CMS yet
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Import the 4 verified Expath Philippines client reviews or add a new genuine client
            review. Published testimonials sync immediately to the public website.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map((t, index) => (
            <div
              key={t.id}
              className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4"
            >
              <div className="space-y-2.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 text-[11px] font-medium rounded border capitalize ${
                      t.status === 'published'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                        : t.status === 'draft'
                          ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                          : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                    }`}
                  >
                    {t.status}
                  </span>
                  {t.featured ? (
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded bg-[#F5C400]/20 text-[#8A6B00] dark:text-[#F5C400]">
                      Featured
                    </span>
                  ) : null}
                  <span className="text-[11px] font-mono text-slate-400">
                    Order #{t.displayOrder}
                  </span>
                  <div className="flex items-center gap-0.5 ml-1">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star
                        key={i}
                        size={12}
                        className="fill-[#D4A600] text-[#D4A600]"
                      />
                    ))}
                  </div>
                </div>

                <blockquote className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed italic">
                  “{t.quote}”
                </blockquote>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-[#101C34] dark:text-white">
                    {t.clientName}
                  </span>
                  <span>·</span>
                  <span>{t.service}</span>
                  <span>·</span>
                  <span>Source: {t.source}</span>
                  {t.reviewDate ? (
                    <>
                      <span>·</span>
                      <span>{t.reviewDate}</span>
                    </>
                  ) : null}
                </div>
              </div>

              {permissions.canEditTestimonials ? (
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Move ${t.clientName} up`}
                    disabled={index === 0}
                    onClick={() => void handleReorder(index, -1)}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${t.clientName} down`}
                    disabled={index === sorted.length - 1}
                    onClick={() => void handleReorder(index, 1)}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleQuickToggleFeatured(t)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
                  >
                    {t.featured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleQuickToggleStatus(
                        t,
                        t.status === 'published' ? 'draft' : 'published'
                      )
                    }
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      t.status === 'published'
                        ? 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {t.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    aria-label={`Edit testimonial from ${t.clientName}`}
                    onClick={() => openEdit(t)}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                  >
                    <Edit3 size={13} />
                  </button>
                  {permissions.canDeleteTestimonials ? (
                    <button
                      type="button"
                      aria-label={`Delete testimonial from ${t.clientName}`}
                      onClick={() => setDeleteTarget(t)}
                      className="p-2 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal with Live Public Preview */}
      {editorOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setEditorOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Testimonial editor"
            className="relative z-10 w-full max-w-4xl bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden my-8"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="text-base font-semibold">
                {form.id ? 'Edit Testimonial' : 'Add Genuine Client Testimonial'}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
              <form onSubmit={handleSave} className="p-6 space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Client Name *</label>
                    <input
                      required
                      value={form.clientName}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, clientName: e.target.value }))
                      }
                      className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Visa Service *</label>
                    <input
                      required
                      value={form.service}
                      onChange={(e) => setForm((f) => ({ ...f, service: e.target.value }))}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Client Quote *</label>
                  <textarea
                    required
                    minLength={10}
                    rows={4}
                    value={form.quote}
                    onChange={(e) => setForm((f) => ({ ...f, quote: e.target.value }))}
                    placeholder="Preserve the client's genuine wording..."
                    className="w-full p-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Rating</label>
                    <select
                      value={form.rating}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, rating: Number(e.target.value) }))
                      }
                      className="w-full h-9 px-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r} Stars
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Source</label>
                    <input
                      required
                      value={form.source}
                      onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
                      placeholder="Facebook / Google"
                      className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Order</label>
                    <input
                      type="number"
                      min={0}
                      max={10000}
                      value={form.displayOrder}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, displayOrder: Number(e.target.value) }))
                      }
                      className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Status</label>
                    <select
                      disabled={!permissions.canPublishTestimonials}
                      value={permissions.canPublishTestimonials ? form.status : 'draft'}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          status: e.target.value as TestimonialStatus,
                        }))
                      }
                      className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      <option value="draft">Draft (Private)</option>
                      {permissions.canPublishTestimonials ? (
                        <>
                          <option value="published">Published (Live on Website)</option>
                          <option value="archived">Archived</option>
                        </>
                      ) : null}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Review Date</label>
                    <input
                      type="date"
                      value={form.reviewDate}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, reviewDate: e.target.value }))
                      }
                      className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-1 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, featured: e.target.checked }))
                      }
                    />
                    <span>Featured first</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.consentConfirmed}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, consentConfirmed: e.target.checked }))
                      }
                    />
                    <span>Client feedback verified / consented (private)</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">
                    Internal Notes (Never Shown Publicly)
                  </label>
                  <input
                    value={form.internalNotes}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, internalNotes: e.target.value }))
                    }
                    className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#101C34] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
                  >
                    {saving ? <Loader2 size={14} className="animate-spin" /> : null}
                    <span>Save Testimonial</span>
                  </button>
                </div>
              </form>

              {/* Live Public Website Preview */}
              <div className="p-6 bg-[#F6F5F0] text-[#101C34] flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4A5262]">
                    <Eye size={13} />
                    <span>Live Website Preview</span>
                  </div>

                  <span className="font-serif text-6xl leading-none text-[#101C34]/15 block -mb-5">
                    “
                  </span>
                  <blockquote className="font-serif italic text-xl sm:text-2xl leading-relaxed text-[#101C34]">
                    “{form.quote || 'Client testimonial quote preview will appear here...'}”
                  </blockquote>
                </div>

                <div className="pt-6 mt-6 border-t border-[#101C34]/15 space-y-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: form.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        size={14}
                        className="fill-[#D4A600] text-[#D4A600]"
                      />
                    ))}
                  </div>
                  <p className="text-sm font-semibold text-[#101C34]">
                    {form.clientName || 'Client Name'}{' '}
                    <span className="font-normal text-[#4A5262]">
                      · {form.service || 'Visa Service'}
                    </span>
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#4A5262]">
                    Source: {form.source || 'Client Feedback'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Delete Confirmation */}
      {deleteTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setDeleteTarget(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm testimonial deletion"
            className="relative z-10 w-full max-w-md bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-xl p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-semibold">Delete testimonial?</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              This removes {deleteTarget.clientName}’s testimonial from both the CMS and the
              public Expath website.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  actor &&
                  void deleteTestimonial(actor, deleteTarget).then(() =>
                    setDeleteTarget(null)
                  )
                }
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
