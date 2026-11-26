import { useMemo, useState, type DragEvent, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarClock,
  Download,
  ExternalLink,
  Kanban,
  Loader2,
  Plus,
  Search,
  Table2,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../AdminAuthContext';
import { useAdminData } from '../AdminDataContext';
import {
  DEFAULT_TIMEZONE,
  LEAD_PRIORITY_META,
  LEAD_STAGE_MAP,
  LEAD_STAGES,
  type LeadPriority,
  type LeadRecord,
  type LeadStage,
} from '../../lib/crmTypes';
import {
  classifyFollowUp,
  formatShortDate,
} from '../../lib/crmAnalytics';
import { buildLeadsCsv, triggerCsvDownload } from '../../lib/crmCsv';
import {
  createManualLead,
  recordActivityLog,
  updateLeadStage,
} from '../../lib/crmService';
import { CONSULTATION_SERVICE_OPTIONS } from '../../lib/formValidation';

export function AdminLeadsPage() {
  const { crmUser, actor, permissions } = useAdminAuth();
  const { leads, followUps, crmUsers, settings, loading } = useAdminData();
  const [searchParams, setSearchParams] = useSearchParams();
  const tz = crmUser?.timezone || DEFAULT_TIMEZONE;

  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [serviceFilter, setServiceFilter] = useState<string>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [showArchived, setShowArchived] = useState(false);

  const [dragLeadId, setDragLeadId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<LeadStage | null>(null);

  const [stageConfirm, setStageConfirm] = useState<{
    lead: LeadRecord;
    targetStage: LeadStage;
  } | null>(null);
  const [lossReason, setLossReason] = useState('');

  const [addModalOpen, setAddModalOpen] = useState(searchParams.get('new') === '1');
  const [creating, setCreating] = useState(false);
  const [formState, setFormState] = useState({
    fullName: '',
    email: '',
    phone: '',
    nationality: '',
    currentLocation: '',
    service: CONSULTATION_SERVICE_OPTIONS[0] as string,
    stage: 'new_lead' as LeadStage,
    priority: settings.defaultLeadPriority as LeadPriority,
    source: settings.leadSources[0] || 'Direct Website',
    assignedTo: crmUser?.email || '',
    consultationDate: '',
    summary: '',
  });

  const overdueByLead = useMemo(() => {
    const now = new Date();
    const map = new Set<string>();
    for (const fu of followUps) {
      if (classifyFollowUp(fu, now, tz) === 'overdue') {
        map.add(fu.leadId);
      }
    }
    return map;
  }, [followUps, tz]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (!showArchived && l.archived) return false;
      if (stageFilter !== 'all' && l.stage !== stageFilter) return false;
      if (priorityFilter !== 'all' && l.priority !== priorityFilter) return false;
      if (serviceFilter !== 'all' && l.service !== serviceFilter) return false;
      if (assigneeFilter === 'unassigned' && l.assignedTo) return false;
      if (
        assigneeFilter !== 'all' &&
        assigneeFilter !== 'unassigned' &&
        l.assignedTo.toLowerCase() !== assigneeFilter.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        l.fullName.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        l.service.toLowerCase().includes(q) ||
        l.nationality.toLowerCase().includes(q)
      );
    });
  }, [leads, showArchived, stageFilter, priorityFilter, serviceFilter, assigneeFilter, search]);

  const requestStageTransition = async (lead: LeadRecord, targetStage: LeadStage) => {
    if (!actor || lead.stage === targetStage) return;
    if (targetStage === 'converted' || targetStage === 'lost') {
      setLossReason(lead.lossReason || '');
      setStageConfirm({ lead, targetStage });
      return;
    }
    await updateLeadStage(actor, lead, targetStage);
  };

  const confirmStageTransition = async () => {
    if (!actor || !stageConfirm) return;
    await updateLeadStage(
      actor,
      stageConfirm.lead,
      stageConfirm.targetStage,
      stageConfirm.targetStage === 'lost' ? lossReason : undefined
    );
    setStageConfirm(null);
    setLossReason('');
  };

  const handleDrop = (e: DragEvent, targetStage: LeadStage) => {
    e.preventDefault();
    setDragOverStage(null);
    const droppedId = e.dataTransfer.getData('text/plain') || dragLeadId;
    setDragLeadId(null);
    const lead = leads.find((l) => l.id === droppedId);
    if (lead) {
      void requestStageTransition(lead, targetStage);
    }
  };

  const handleCreateLead = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor || !formState.fullName.trim()) return;
    setCreating(true);
    try {
      const assignee = crmUsers.find(
        (u) => u.email.toLowerCase() === formState.assignedTo.toLowerCase()
      );
      await createManualLead(actor, {
        ...formState,
        assignedTo: assignee?.email || '',
        assignedToName: assignee?.name || '',
      });
      setAddModalOpen(false);
      if (searchParams.get('new')) {
        searchParams.delete('new');
        setSearchParams(searchParams, { replace: true });
      }
      setFormState({
        fullName: '',
        email: '',
        phone: '',
        nationality: '',
        currentLocation: '',
        service: CONSULTATION_SERVICE_OPTIONS[0],
        stage: 'new_lead',
        priority: settings.defaultLeadPriority,
        source: settings.leadSources[0] || 'Direct Website',
        assignedTo: crmUser?.email || '',
        consultationDate: '',
        summary: '',
      });
    } finally {
      setCreating(false);
    }
  };

  const handleExport = () => {
    if (!permissions.canExportBulkData) return;
    const csv = buildLeadsCsv(filtered);
    triggerCsvDownload(`expath-leads-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    if (actor) {
      void recordActivityLog(actor, {
        action: 'csv_exported',
        entityType: 'lead',
        entityId: 'leads_export',
        summary: `Exported ${filtered.length} leads to CSV`,
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center rounded-lg bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 p-1 self-start">
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              viewMode === 'kanban'
                ? 'bg-[#101C34] text-white dark:bg-[#F5C400] dark:text-[#101C34]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Kanban size={14} />
            <span>Pipeline Board</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              viewMode === 'table'
                ? 'bg-[#101C34] text-white dark:bg-[#F5C400] dark:text-[#101C34]'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Table2 size={14} />
            <span>Table View</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 mr-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
              className="rounded cursor-pointer"
            />
            <span>Show archived</span>
          </label>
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
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads by name, email, service, nationality..."
            className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 focus:border-[#101C34] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by stage"
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="all">All Stages</option>
          {LEAD_STAGES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by service"
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="all">All Services</option>
          {CONSULTATION_SERVICE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="flex-1 h-9 px-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>

          <select
            aria-label="Filter by assigned staff"
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="flex-1 h-9 px-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="all">All Staff</option>
            <option value="unassigned">Unassigned</option>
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

      {/* Pipeline Kanban View */}
      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">Loading leads...</div>
      ) : viewMode === 'kanban' ? (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-4 min-w-max">
            {LEAD_STAGES.map((stage) => {
              const stageLeads = filtered.filter((l) => l.stage === stage.key);
              const isDropTarget = dragOverStage === stage.key;
              return (
                <div
                  key={stage.key}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverStage(stage.key);
                  }}
                  onDragLeave={() => setDragOverStage(null)}
                  onDrop={(e) => handleDrop(e, stage.key)}
                  className={`w-[290px] shrink-0 rounded-xl border transition-colors flex flex-col max-h-[72vh] ${
                    isDropTarget
                      ? 'border-[#F5C400] bg-[#F5C400]/5'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-[#0E1626]'
                  }`}
                >
                  <div className="p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2 h-2 rounded-full shrink-0 ${stage.accentBar}`} />
                      <h2 className="text-xs font-semibold text-[#101C34] dark:text-white truncate">
                        {stage.label}
                      </h2>
                    </div>
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                      {stageLeads.length}
                    </span>
                  </div>

                  <div className="p-2.5 space-y-2.5 overflow-y-auto flex-1">
                    {stageLeads.length === 0 ? (
                      <div className="py-8 px-3 text-center text-[11px] text-slate-400 border border-dashed border-slate-300/70 dark:border-slate-700 rounded-lg">
                        Drop lead here
                      </div>
                    ) : (
                      stageLeads.map((lead) => {
                        const hasOverdue = overdueByLead.has(lead.id);
                        return (
                          <div
                            key={lead.id}
                            draggable
                            onDragStart={(e) => {
                              setDragLeadId(lead.id);
                              e.dataTransfer.setData('text/plain', lead.id);
                            }}
                            onDragEnd={() => {
                              setDragLeadId(null);
                              setDragOverStage(null);
                            }}
                            className="bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-800 hover:border-[#101C34]/30 dark:hover:border-[#F5C400]/40 rounded-lg p-3.5 shadow-2xs space-y-2.5 cursor-grab active:cursor-grabbing"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                to={`/admin/leads/${lead.id}`}
                                className="text-sm font-semibold text-[#101C34] dark:text-white hover:underline leading-snug"
                              >
                                {lead.fullName}
                              </Link>
                              <span
                                className={`px-1.5 py-0.5 text-[10px] font-semibold rounded border shrink-0 ${
                                  LEAD_PRIORITY_META[lead.priority].badgeClass
                                }`}
                              >
                                {LEAD_PRIORITY_META[lead.priority].label}
                              </span>
                            </div>

                            <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                              {lead.service}
                            </p>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="truncate max-w-[130px]">
                                {lead.assignedToName || 'Unassigned'}
                              </span>
                              {hasOverdue ? (
                                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold">
                                  <AlertTriangle size={11} />
                                  Overdue
                                </span>
                              ) : lead.nextFollowUpAt ? (
                                <span className="inline-flex items-center gap-1">
                                  <CalendarClock size={11} />
                                  {formatShortDate(lead.nextFollowUpAt, tz)}
                                </span>
                              ) : null}
                            </div>

                            {/* Accessible keyboard stage switcher */}
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                              <select
                                aria-label={`Move ${lead.fullName} to stage`}
                                value={lead.stage}
                                onChange={(e) =>
                                  void requestStageTransition(lead, e.target.value as LeadStage)
                                }
                                className="flex-1 h-7 px-2 text-[11px] rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                              >
                                {LEAD_STAGES.map((opt) => (
                                  <option key={opt.key} value={opt.key}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                              <Link
                                to={`/admin/leads/${lead.id}`}
                                aria-label={`Open ${lead.fullName} profile`}
                                className="p-1.5 rounded border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-[#101C34] dark:hover:text-white"
                              >
                                <ExternalLink size={12} />
                              </Link>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Table View */
        <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-500 dark:text-slate-400">
              No leads match your filters. Convert an inquiry or click “Add Lead”.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Lead</th>
                    <th className="py-3 px-3">Service</th>
                    <th className="py-3 px-3">Stage</th>
                    <th className="py-3 px-3">Priority</th>
                    <th className="py-3 px-3">Assigned</th>
                    <th className="py-3 px-3">Next Follow-up</th>
                    <th className="py-3 px-4 text-right">Profile</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {filtered.map((lead) => (
                    <tr
                      key={lead.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <Link
                          to={`/admin/leads/${lead.id}`}
                          className="font-semibold text-sm text-[#101C34] dark:text-white hover:underline block"
                        >
                          {lead.fullName}
                        </Link>
                        <span className="text-slate-500">{lead.email || lead.phone || '—'}</span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-700 dark:text-slate-300">
                        {lead.service}
                      </td>
                      <td className="py-3.5 px-3">
                        <select
                          aria-label={`Stage for ${lead.fullName}`}
                          value={lead.stage}
                          onChange={(e) =>
                            void requestStageTransition(lead, e.target.value as LeadStage)
                          }
                          className={`px-2 py-1 rounded border text-[11px] font-medium ${
                            LEAD_STAGE_MAP[lead.stage].badgeClass
                          }`}
                        >
                          {LEAD_STAGES.map((opt) => (
                            <option key={opt.key} value={opt.key}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-medium ${
                            LEAD_PRIORITY_META[lead.priority].badgeClass
                          }`}
                        >
                          {LEAD_PRIORITY_META[lead.priority].label}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-600 dark:text-slate-300">
                        {lead.assignedToName || 'Unassigned'}
                      </td>
                      <td className="py-3.5 px-3">
                        {overdueByLead.has(lead.id) ? (
                          <span className="text-rose-600 dark:text-rose-400 font-semibold">
                            Overdue · {formatShortDate(lead.nextFollowUpAt, tz)}
                          </span>
                        ) : lead.nextFollowUpAt ? (
                          formatShortDate(lead.nextFollowUpAt, tz)
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link
                          to={`/admin/leads/${lead.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <span>Open</span>
                          <ExternalLink size={12} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Confirmation Modal for Converted / Lost */}
      {stageConfirm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setStageConfirm(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm stage change"
            className="relative z-10 w-full max-w-md bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-xl p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-semibold text-[#101C34] dark:text-white">
              {stageConfirm.targetStage === 'converted'
                ? `Mark ${stageConfirm.lead.fullName} as Converted?`
                : `Mark ${stageConfirm.lead.fullName} as Lost?`}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {stageConfirm.targetStage === 'converted'
                ? 'This records that the prospective client has formally engaged Expath Philippines for consultancy assistance. It does not imply Philippine government visa approval.'
                : 'Record an optional reason why this opportunity was lost so Expath can improve future consultancy follow-ups.'}
            </p>
            {stageConfirm.targetStage === 'lost' ? (
              <textarea
                rows={3}
                value={lossReason}
                onChange={(e) => setLossReason(e.target.value)}
                placeholder="Reason (e.g., postponed relocation, did not meet age/deposit criteria, unresponsive)..."
                className="w-full p-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            ) : null}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStageConfirm(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void confirmStageTransition()}
                className={`px-4 py-2 rounded-lg text-white text-xs font-semibold cursor-pointer ${
                  stageConfirm.targetStage === 'converted'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                Confirm Stage Update
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Manual Add Lead Modal */}
      {addModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setAddModalOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add new lead"
            className="relative z-10 w-full max-w-xl bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden my-8"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="text-base font-semibold text-[#101C34] dark:text-white">
                Add Manual Lead
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close add lead modal"
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Full Name *</label>
                  <input
                    required
                    minLength={2}
                    value={formState.fullName}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, fullName: e.target.value }))
                    }
                    className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={formState.email}
                    onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Phone / WhatsApp</label>
                  <input
                    value={formState.phone}
                    onChange={(e) => setFormState((s) => ({ ...s, phone: e.target.value }))}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Nationality</label>
                  <input
                    value={formState.nationality}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, nationality: e.target.value }))
                    }
                    className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Visa Service *</label>
                  <select
                    value={formState.service}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, service: e.target.value }))
                    }
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    {CONSULTATION_SERVICE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Source</label>
                  <select
                    value={formState.source}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, source: e.target.value }))
                    }
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    {settings.leadSources.map((src) => (
                      <option key={src} value={src}>
                        {src}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Priority</label>
                  <select
                    value={formState.priority}
                    onChange={(e) =>
                      setFormState((s) => ({
                        ...s,
                        priority: e.target.value as LeadPriority,
                      }))
                    }
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Assigned Staff</label>
                  <select
                    value={formState.assignedTo}
                    onChange={(e) =>
                      setFormState((s) => ({ ...s, assignedTo: e.target.value }))
                    }
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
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
              </div>

              <div>
                <label className="block text-xs font-medium mb-1">Case Summary / Notes</label>
                <textarea
                  rows={3}
                  value={formState.summary}
                  onChange={(e) => setFormState((s) => ({ ...s, summary: e.target.value }))}
                  placeholder="Key background, timeline, or visa requirements..."
                  className="w-full p-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
                >
                  {creating ? <Loader2 size={14} className="animate-spin" /> : null}
                  <span>Create Lead</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
