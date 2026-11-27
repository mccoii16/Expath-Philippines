import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Archive,
  CheckSquare,
  Download,
  ExternalLink,
  FileSpreadsheet,
  Filter,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useAdminAuth } from '../AdminAuthContext';
import { useAdminData } from '../AdminDataContext';
import {
  DEFAULT_TIMEZONE,
  INQUIRY_STATUS_META,
  toMillis,
  type InquiryStatus,
} from '../../lib/crmTypes';
import { formatDateTimeInTimezone } from '../../lib/crmAnalytics';
import { buildInquiriesCsv, triggerCsvDownload } from '../../lib/crmCsv';
import { bulkUpdateInquiriesStatus, recordActivityLog } from '../../lib/crmService';
import { CONSULTATION_SERVICE_OPTIONS } from '../../lib/formValidation';

const PAGE_SIZE = 20;

export function AdminInquiriesPage() {
  const { crmUser, actor, permissions } = useAdminAuth();
  const { inquiries, crmUsers, loading } = useAdminData();
  const [searchParams] = useSearchParams();
  const tz = crmUser?.timezone || DEFAULT_TIMEZONE;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>(
    searchParams.get('status') || 'all'
  );
  const [serviceFilter, setServiceFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const uniqueSources = useMemo(() => {
    const set = new Set<string>();
    inquiries.forEach((i) => {
      if (i.leadSource) set.add(i.leadSource);
    });
    return Array.from(set).sort();
  }, [inquiries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = inquiries.filter((i) => {
      if (statusFilter !== 'all' && i.status !== statusFilter) return false;
      if (serviceFilter !== 'all' && i.service !== serviceFilter) return false;
      if (sourceFilter !== 'all' && i.leadSource !== sourceFilter) return false;
      if (assigneeFilter === 'unassigned' && i.assignedTo) return false;
      if (
        assigneeFilter !== 'all' &&
        assigneeFilter !== 'unassigned' &&
        i.assignedTo.toLowerCase() !== assigneeFilter.toLowerCase()
      ) {
        return false;
      }
      if (!q) return true;
      return (
        i.fullName.toLowerCase().includes(q) ||
        i.email.toLowerCase().includes(q) ||
        i.phone.toLowerCase().includes(q) ||
        i.referenceId.toLowerCase().includes(q) ||
        i.service.toLowerCase().includes(q) ||
        i.utmCampaign.toLowerCase().includes(q) ||
        i.submissionPage.toLowerCase().includes(q)
      );
    });
    return list.sort((a, b) => {
      const diff = toMillis(b.createdAt) - toMillis(a.createdAt);
      return sortBy === 'newest' ? diff : -diff;
    });
  }, [inquiries, search, statusFilter, serviceFilter, sourceFilter, assigneeFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectPage = () => {
    const pageIds = paginated.map((i) => i.id);
    const allSelected = pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleBulkStatus = async (status: InquiryStatus) => {
    if (!actor || selectedIds.length === 0) return;
    setBusy(true);
    try {
      await bulkUpdateInquiriesStatus(actor, selectedIds, status);
      setSelectedIds([]);
    } finally {
      setBusy(false);
    }
  };

  const handleExport = () => {
    if (!permissions.canExportBulkData) return;
    const csv = buildInquiriesCsv(filtered);
    triggerCsvDownload(`expath-inquiries-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    if (actor) {
      void recordActivityLog(actor, {
        action: 'csv_exported',
        entityType: 'inquiry',
        entityId: 'filtered_export',
        summary: `Exported ${filtered.length} filtered inquiries to CSV`,
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Status Tabs & Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['all', 'All'],
              ['new', 'New'],
              ['read', 'Read'],
              ['responded', 'Responded'],
              ['converted_to_lead', 'Converted'],
              ['archived', 'Archived'],
              ['spam', 'Spam'],
            ] as const
          ).map(([key, label]) => {
            const count =
              key === 'all'
                ? inquiries.length
                : inquiries.filter((i) => i.status === key).length;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setStatusFilter(key);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === key
                    ? 'bg-[#101C34] text-white dark:bg-[#F5C400] dark:text-[#101C34]'
                    : 'bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {label} <span className="ml-1 opacity-70 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <Link
            to="/admin/integrations"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/70 dark:hover:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-medium transition-colors"
          >
            <FileSpreadsheet size={14} />
            <span>Sync to Google Sheets</span>
          </Link>
          {permissions.canExportBulkData ? (
            <button
              type="button"
              onClick={handleExport}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101828] hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium disabled:opacity-50 cursor-pointer"
            >
              <Download size={14} />
              <span>Export Filtered CSV ({filtered.length})</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, phone, ref ID, campaign..."
            className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:bg-white dark:focus:bg-slate-950 focus:border-[#101C34] focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by visa service"
          value={serviceFilter}
          onChange={(e) => {
            setServiceFilter(e.target.value);
            setPage(1);
          }}
          className="h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="all">All Visa Services</option>
          {CONSULTATION_SERVICE_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by lead source"
          value={sourceFilter}
          onChange={(e) => {
            setSourceFilter(e.target.value);
            setPage(1);
          }}
          className="h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="all">All Sources</option>
          {uniqueSources.map((src) => (
            <option key={src} value={src}>
              {src}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            aria-label="Filter by assigned staff"
            value={assigneeFilter}
            onChange={(e) => {
              setAssigneeFilter(e.target.value);
              setPage(1);
            }}
            className="flex-1 h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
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

          <select
            aria-label="Sort order"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}
            className="w-24 h-9 px-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
          </select>
        </div>
      </div>

      {/* Bulk Action Strip */}
      {selectedIds.length > 0 ? (
        <div className="bg-[#101C34] text-white rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium">
            {selectedIds.length} {selectedIds.length === 1 ? 'inquiry' : 'inquiries'} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleBulkStatus('read')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
            >
              <CheckSquare size={13} />
              <span>Mark Read</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleBulkStatus('archived')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
            >
              <Archive size={13} />
              <span>Archive</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleBulkStatus('spam')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-medium cursor-pointer"
            >
              <ShieldAlert size={13} />
              <span>Mark Spam</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-xs text-slate-300 hover:text-white px-2 cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      ) : null}

      {/* Table */}
      <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading inquiries...</div>
        ) : paginated.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Filter size={24} className="mx-auto text-slate-400" />
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No inquiries match the current filters
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              New submissions from the Expath Philippines website consultation forms will appear
              here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3 pl-4 pr-2 w-10">
                    <input
                      type="checkbox"
                      aria-label="Select all inquiries on page"
                      checked={
                        paginated.length > 0 &&
                        paginated.every((i) => selectedIds.includes(i.id))
                      }
                      onChange={toggleSelectPage}
                      className="rounded cursor-pointer"
                    />
                  </th>
                  <th className="py-3 px-3">Client & Reference</th>
                  <th className="py-3 px-3">Service</th>
                  <th className="py-3 px-3">Source</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Assigned</th>
                  <th className="py-3 px-3">Submitted</th>
                  <th className="py-3 pl-3 pr-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {paginated.map((inq) => {
                  const isUnread = inq.status === 'new';
                  return (
                    <tr
                      key={inq.id}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                        isUnread ? 'bg-[#F5C400]/[0.04]' : ''
                      }`}
                    >
                      <td className="py-3.5 pl-4 pr-2 align-top">
                        <input
                          type="checkbox"
                          aria-label={`Select inquiry from ${inq.fullName}`}
                          checked={selectedIds.includes(inq.id)}
                          onChange={() => toggleSelect(inq.id)}
                          className="mt-1 rounded cursor-pointer"
                        />
                      </td>
                      <td className="py-3.5 px-3 align-top">
                        <Link
                          to={`/admin/inquiries/${inq.id}`}
                          className="group block space-y-0.5"
                        >
                          <div className="flex items-center gap-2">
                            {isUnread ? (
                              <span
                                aria-label="New unread inquiry"
                                className="w-2 h-2 rounded-full bg-[#F5C400] shrink-0"
                              />
                            ) : null}
                            <span
                              className={`text-sm group-hover:underline ${
                                isUnread
                                  ? 'font-semibold text-[#101C34] dark:text-white'
                                  : 'font-medium text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              {inq.fullName}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {inq.email}
                          </p>
                          <p className="text-[11px] font-mono text-slate-400">
                            {inq.referenceId}
                          </p>
                        </Link>
                      </td>
                      <td className="py-3.5 px-3 align-top">
                        <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                          {inq.service}
                        </p>
                        {inq.nationality ? (
                          <p className="text-[11px] text-slate-500 mt-0.5">{inq.nationality}</p>
                        ) : null}
                      </td>
                      <td className="py-3.5 px-3 align-top">
                        <p className="text-xs text-slate-700 dark:text-slate-300">
                          {inq.leadSource || 'Direct Website'}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate max-w-[140px]">
                          {inq.submissionPage}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 align-top">
                        <span
                          className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded border ${
                            INQUIRY_STATUS_META[inq.status].badgeClass
                          }`}
                        >
                          {INQUIRY_STATUS_META[inq.status].label}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 align-top text-xs text-slate-600 dark:text-slate-300">
                        {inq.assignedToName || inq.assignedTo || 'Unassigned'}
                      </td>
                      <td className="py-3.5 px-3 align-top text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatDateTimeInTimezone(toMillis(inq.createdAt), tz)}
                      </td>
                      <td className="py-3.5 pl-3 pr-4 align-top text-right">
                        <Link
                          to={`/admin/inquiries/${inq.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#101C34] dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <span>Review</span>
                          <ExternalLink size={12} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 ? (
          <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>
              Page {currentPage} of {totalPages} ({filtered.length} records)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1 rounded border border-slate-200 dark:border-slate-700 disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
