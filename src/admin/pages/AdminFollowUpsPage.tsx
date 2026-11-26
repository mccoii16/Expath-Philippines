import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  List,
  Loader2,
  Plus,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../AdminAuthContext';
import { useAdminData } from '../AdminDataContext';
import {
  classifyFollowUp,
  formatDateTimeInTimezone,
  getDateKeyInTimezone,
} from '../../lib/crmAnalytics';
import { DEFAULT_TIMEZONE, type FollowUpRecord } from '../../lib/crmTypes';
import {
  completeFollowUp,
  createFollowUp,
  recordActivityLog,
  updateFollowUp,
} from '../../lib/crmService';
import { buildFollowUpsCsv, triggerCsvDownload } from '../../lib/crmCsv';

type TabKey = 'overdue' | 'today' | 'upcoming' | 'completed' | 'all';

export function AdminFollowUpsPage() {
  const { crmUser, actor, permissions } = useAdminAuth();
  const { followUps, leads, crmUsers, loading } = useAdminData();
  const tz = crmUser?.timezone || DEFAULT_TIMEZONE;

  const [tab, setTab] = useState<TabKey>('overdue');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [calMonth, setCalMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const [newOpen, setNewOpen] = useState(false);
  const [savingNew, setSavingNew] = useState(false);
  const [newForm, setNewForm] = useState({
    leadId: '',
    title: '',
    dueAt: '',
    assignedTo: crmUser?.email || '',
    notes: '',
  });

  const [rescheduleTarget, setRescheduleTarget] = useState<FollowUpRecord | null>(null);
  const [rescheduleDue, setRescheduleDue] = useState('');
  const [rescheduleTitle, setRescheduleTitle] = useState('');
  const [rescheduleNotes, setRescheduleNotes] = useState('');

  const classified = useMemo(() => {
    const now = new Date();
    return followUps.map((item) => ({
      item,
      bucket: classifyFollowUp(item, now, tz),
    }));
  }, [followUps, tz]);

  const counts = useMemo(
    () => ({
      overdue: classified.filter((c) => c.bucket === 'overdue').length,
      today: classified.filter((c) => c.bucket === 'today').length,
      upcoming: classified.filter((c) => c.bucket === 'upcoming').length,
      completed: classified.filter((c) => c.bucket === 'completed').length,
      all: classified.length,
    }),
    [classified]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return classified
      .filter(({ item, bucket }) => {
        if (tab !== 'all' && bucket !== tab) return false;
        if (
          assigneeFilter !== 'all' &&
          item.assignedTo.toLowerCase() !== assigneeFilter.toLowerCase()
        ) {
          return false;
        }
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.leadName.toLowerCase().includes(q) ||
          item.service.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => Date.parse(a.item.dueAt) - Date.parse(b.item.dueAt));
  }, [classified, tab, assigneeFilter, search]);

  const calendarGrid = useMemo(() => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { day: number | null; dateKey: string; items: FollowUpRecord[] }[] = [];

    for (let i = 0; i < firstDay; i += 1) {
      cells.push({ day: null, dateKey: `empty-${i}`, items: [] });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayItems = followUps.filter((f) => {
        const d = new Date(f.dueAt);
        return !Number.isNaN(d.getTime()) && getDateKeyInTimezone(d, tz) === key;
      });
      cells.push({ day, dateKey: key, items: dayItems });
    }
    return cells;
  }, [calMonth, followUps, tz]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor || !newForm.leadId || !newForm.title.trim() || !newForm.dueAt) return;
    const lead = leads.find((l) => l.id === newForm.leadId);
    if (!lead) return;
    setSavingNew(true);
    try {
      const assignee = crmUsers.find(
        (u) => u.email.toLowerCase() === newForm.assignedTo.toLowerCase()
      );
      await createFollowUp(actor, {
        leadId: lead.id,
        leadName: lead.fullName,
        service: lead.service,
        title: newForm.title,
        notes: newForm.notes,
        dueAt: new Date(newForm.dueAt).toISOString(),
        assignedTo: assignee?.email || actor.email,
        assignedToName: assignee?.name || actor.name,
      });
      setNewOpen(false);
      setNewForm({
        leadId: '',
        title: '',
        dueAt: '',
        assignedTo: crmUser?.email || '',
        notes: '',
      });
    } finally {
      setSavingNew(false);
    }
  };

  const handleRescheduleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor || !rescheduleTarget || !rescheduleDue) return;
    await updateFollowUp(actor, rescheduleTarget, {
      title: rescheduleTitle,
      notes: rescheduleNotes,
      dueAt: new Date(rescheduleDue).toISOString(),
      status: 'pending',
    });
    setRescheduleTarget(null);
  };

  const handleExport = () => {
    if (!permissions.canExportBulkData) return;
    const rows = filtered.map((f) => f.item);
    triggerCsvDownload(
      `expath-follow-ups-${new Date().toISOString().slice(0, 10)}.csv`,
      buildFollowUpsCsv(rows)
    );
    if (actor) {
      void recordActivityLog(actor, {
        action: 'csv_exported',
        entityType: 'follow_up',
        entityId: 'followups_export',
        summary: `Exported ${rows.length} follow-up tasks to CSV`,
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['overdue', 'Overdue'],
              ['today', 'Today'],
              ['upcoming', 'Upcoming'],
              ['completed', 'Completed'],
              ['all', 'All'],
            ] as [TabKey, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                tab === key
                  ? 'bg-[#101C34] text-white dark:bg-[#F5C400] dark:text-[#101C34]'
                  : 'bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {label} <span className="ml-1 opacity-75 tabular-nums">{counts[key]}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#101C34] text-white dark:bg-[#F5C400] dark:text-[#101C34]'
                  : 'text-slate-500'
              }`}
            >
              <List size={13} />
              <span>List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-medium cursor-pointer ${
                viewMode === 'calendar'
                  ? 'bg-[#101C34] text-white dark:bg-[#F5C400] dark:text-[#101C34]'
                  : 'text-slate-500'
              }`}
            >
              <CalendarIcon size={13} />
              <span>Calendar</span>
            </button>
          </div>

          {permissions.canExportBulkData ? (
            <button
              type="button"
              onClick={handleExport}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101828] text-xs font-medium disabled:opacity-50 cursor-pointer"
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => setNewOpen(true)}
            disabled={leads.length === 0}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold disabled:opacity-50 cursor-pointer"
          >
            <Plus size={14} />
            <span>Schedule Follow-up</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search follow-ups by task, lead name, or visa service..."
          className="flex-1 h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
        />
        <select
          aria-label="Filter by assigned staff"
          value={assigneeFilter}
          onChange={(e) => setAssigneeFilter(e.target.value)}
          className="sm:w-56 h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="all">All Assigned Staff</option>
          {crmUsers
            .filter((u) => u.status === 'active')
            .map((u) => (
              <option key={u.id} value={u.email}>
                {u.name}
              </option>
            ))}
        </select>
        <div className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] text-slate-600 dark:text-slate-300">
          <Clock size={12} />
          <span>TZ: {tz}</span>
        </div>
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">Loading follow-ups...</div>
      ) : viewMode === 'list' ? (
        <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-500 dark:text-slate-400">
              No follow-ups in this bucket. Schedule a follow-up from here or from any lead profile.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map(({ item, bucket }) => (
                <div
                  key={item.id}
                  className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded border ${
                          bucket === 'overdue'
                            ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
                            : bucket === 'today'
                              ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                              : bucket === 'completed'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                                : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {bucket}
                      </span>
                      <p
                        className={`text-sm font-semibold ${
                          item.status === 'completed'
                            ? 'line-through text-slate-400'
                            : 'text-[#101C34] dark:text-white'
                        }`}
                      >
                        {item.title}
                      </p>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Lead:{' '}
                      <Link
                        to={`/admin/leads/${item.leadId}`}
                        className="font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {item.leadName}
                      </Link>{' '}
                      · {item.service} · Assigned to {item.assignedToName || item.assignedTo}
                    </p>
                    {item.notes ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.notes}</p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
                      {formatDateTimeInTimezone(item.dueAt, tz)}
                    </span>
                    {item.status === 'pending' && actor ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setRescheduleTarget(item);
                            setRescheduleTitle(item.title);
                            setRescheduleNotes(item.notes);
                            setRescheduleDue(item.dueAt.slice(0, 16));
                          }}
                          className="px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          onClick={() => void completeFollowUp(actor, item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 size={13} />
                          <span>Complete</span>
                        </button>
                      </>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Calendar View */
        <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#101C34] dark:text-white">
              {calMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() =>
                  setCalMonth((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1))
                }
                className="p-1.5 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() =>
                  setCalMonth((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1))
                }
                className="p-1.5 rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {calendarGrid.map((cell) => (
              <div
                key={cell.dateKey}
                className={`min-h-[92px] p-2 rounded-lg border text-left ${
                  cell.day === null
                    ? 'border-transparent bg-transparent'
                    : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40'
                }`}
              >
                {cell.day !== null ? (
                  <>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {cell.day}
                    </p>
                    <div className="space-y-1">
                      {cell.items.slice(0, 3).map((fu) => (
                        <Link
                          key={fu.id}
                          to={`/admin/leads/${fu.leadId}`}
                          className={`block px-1.5 py-0.5 rounded text-[10px] font-medium truncate ${
                            fu.status === 'completed'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-[#101C34] text-white dark:bg-[#F5C400] dark:text-[#101C34]'
                          }`}
                        >
                          {fu.leadName}: {fu.title}
                        </Link>
                      ))}
                      {cell.items.length > 3 ? (
                        <p className="text-[10px] text-slate-400">
                          +{cell.items.length - 3} more
                        </p>
                      ) : null}
                    </div>
                  </>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Follow-up Modal */}
      {newOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setNewOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Schedule follow-up"
            className="relative z-10 w-full max-w-lg bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="text-base font-semibold">Schedule Follow-up</h3>
              <button
                type="button"
                onClick={() => setNewOpen(false)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1">Lead *</label>
                <select
                  required
                  value={newForm.leadId}
                  onChange={(e) => setNewForm((f) => ({ ...f, leadId: e.target.value }))}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <option value="">Select a CRM lead...</option>
                  {leads
                    .filter((l) => !l.archived)
                    .map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.fullName} — {l.service}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Task Title *</label>
                <input
                  required
                  value={newForm.title}
                  onChange={(e) => setNewForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="e.g., Confirm BI personal appearance date"
                  className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Due Date & Time *</label>
                  <input
                    type="datetime-local"
                    required
                    value={newForm.dueAt}
                    onChange={(e) => setNewForm((f) => ({ ...f, dueAt: e.target.value }))}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Assign Staff</label>
                  <select
                    value={newForm.assignedTo}
                    onChange={(e) =>
                      setNewForm((f) => ({ ...f, assignedTo: e.target.value }))
                    }
                    className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    {crmUsers
                      .filter((u) => u.status === 'active')
                      .map((u) => (
                        <option key={u.id} value={u.email}>
                          {u.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Notes</label>
                <textarea
                  rows={3}
                  value={newForm.notes}
                  onChange={(e) => setNewForm((f) => ({ ...f, notes: e.target.value }))}
                  className="w-full p-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNewOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingNew}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#101C34] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
                >
                  {savingNew ? <Loader2 size={14} className="animate-spin" /> : null}
                  <span>Schedule</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Reschedule Modal */}
      {rescheduleTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setRescheduleTarget(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Reschedule follow-up"
            className="relative z-10 w-full max-w-md bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-xl p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-semibold">Edit / Reschedule Follow-up</h3>
            <form onSubmit={handleRescheduleSave} className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Task Title</label>
                <input
                  required
                  value={rescheduleTitle}
                  onChange={(e) => setRescheduleTitle(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">New Due Date & Time</label>
                <input
                  type="datetime-local"
                  required
                  value={rescheduleDue}
                  onChange={(e) => setRescheduleDue(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={rescheduleNotes}
                  onChange={(e) => setRescheduleNotes(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#101C34] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
                >
                  Save Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
