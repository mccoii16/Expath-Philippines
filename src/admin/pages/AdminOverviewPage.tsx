import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Download,
  Inbox,
  Kanban,
  MessageSquareQuote,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { useAdminAuth } from '../AdminAuthContext';
import { useAdminData } from '../AdminDataContext';
import {
  buildCategoryBreakdown,
  buildLeadFunnel,
  buildTrendSeries,
  classifyFollowUp,
  computeDashboardKpis,
  formatDateTimeInTimezone,
  resolveDateBounds,
  type DateRangePreset,
  type TrendGranularity,
} from '../../lib/crmAnalytics';
import {
  DEFAULT_TIMEZONE,
  INQUIRY_STATUS_META,
  LEAD_STAGE_MAP,
  toMillis,
} from '../../lib/crmTypes';
import { buildInquiriesCsv, triggerCsvDownload } from '../../lib/crmCsv';
import { recordActivityLog } from '../../lib/crmService';

const DATE_PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'last_7_days', label: 'Last 7 days' },
  { value: 'last_30_days', label: 'Last 30 days' },
  { value: 'this_month', label: 'This month' },
  { value: 'last_month', label: 'Last month' },
  { value: 'this_year', label: 'This year' },
  { value: 'all_time', label: 'All time' },
  { value: 'custom', label: 'Custom' },
];

export function AdminOverviewPage() {
  const { crmUser, actor, permissions } = useAdminAuth();
  const { loading, inquiries, leads, followUps, testimonials, activityLogs } =
    useAdminData();
  const navigate = useNavigate();
  const tz = crmUser?.timezone || DEFAULT_TIMEZONE;

  const [preset, setPreset] = useState<DateRangePreset>('last_30_days');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [granularity, setGranularity] = useState<TrendGranularity>('daily');

  const bounds = useMemo(
    () => resolveDateBounds(preset, new Date(), customStart, customEnd),
    [preset, customStart, customEnd]
  );

  const kpis = useMemo(
    () =>
      computeDashboardKpis({
        inquiries,
        leads,
        followUps,
        testimonials,
        bounds,
        timeZone: tz,
      }),
    [inquiries, leads, followUps, testimonials, bounds, tz]
  );

  const trendData = useMemo(
    () => buildTrendSeries(inquiries, leads, granularity, bounds, tz),
    [inquiries, leads, granularity, bounds, tz]
  );

  const serviceBreakdown = useMemo(() => {
    const filtered = inquiries.filter((i) => {
      const ms = toMillis(i.createdAt);
      return (
        i.status !== 'spam' &&
        (bounds.startMs === 0 ? ms <= bounds.endMs : ms >= bounds.startMs && ms <= bounds.endMs)
      );
    });
    return buildCategoryBreakdown(filtered.map((i) => ({ key: i.service }))).slice(0, 7);
  }, [inquiries, bounds]);

  const sourceBreakdown = useMemo(() => {
    const filtered = inquiries.filter((i) => {
      const ms = toMillis(i.createdAt);
      return (
        i.status !== 'spam' &&
        (bounds.startMs === 0 ? ms <= bounds.endMs : ms >= bounds.startMs && ms <= bounds.endMs)
      );
    });
    return buildCategoryBreakdown(filtered.map((i) => ({ key: i.leadSource }))).slice(0, 6);
  }, [inquiries, bounds]);

  const funnelData = useMemo(() => buildLeadFunnel(leads), [leads]);

  const priorityFollowUps = useMemo(() => {
    const now = new Date();
    return followUps
      .filter((f) => f.status === 'pending')
      .map((f) => ({ item: f, bucket: classifyFollowUp(f, now, tz) }))
      .sort((a, b) => Date.parse(a.item.dueAt) - Date.parse(b.item.dueAt))
      .slice(0, 6);
  }, [followUps, tz]);

  const handleQuickExport = () => {
    if (!permissions.canExportBulkData) return;
    const csv = buildInquiriesCsv(inquiries);
    triggerCsvDownload(`expath-inquiries-${new Date().toISOString().slice(0, 10)}.csv`, csv);
    if (actor) {
      void recordActivityLog(actor, {
        action: 'csv_exported',
        entityType: 'inquiry',
        entityId: 'overview_export',
        summary: `Exported ${inquiries.length} inquiries to CSV`,
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        </div>
      </div>
    );
  }

  const kpiCards: {
    label: string;
    value: string | number;
    delta?: number | null;
    helper: string;
    icon: typeof Inbox;
    accent?: 'amber' | 'rose' | 'emerald' | 'navy';
    to: string;
  }[] = [
    {
      label: 'Total Inquiries',
      value: kpis.totalInquiries,
      delta: kpis.totalInquiriesDelta,
      helper: bounds.label,
      icon: Inbox,
      accent: 'navy',
      to: '/admin/inquiries',
    },
    {
      label: 'New Unread Inquiries',
      value: kpis.newInquiries,
      helper: 'Awaiting first review',
      icon: AlertCircle,
      accent: kpis.newInquiries > 0 ? 'amber' : 'navy',
      to: '/admin/inquiries?status=new',
    },
    {
      label: 'Active Leads',
      value: kpis.activeLeads,
      delta: kpis.activeLeadsDelta,
      helper: 'Open pipeline opportunities',
      icon: Kanban,
      accent: 'navy',
      to: '/admin/leads',
    },
    {
      label: 'Consultations Scheduled',
      value: kpis.consultationsScheduled,
      helper: 'Active booked consultations',
      icon: CalendarClock,
      accent: 'navy',
      to: '/admin/leads',
    },
    {
      label: 'Converted Clients',
      value: kpis.convertedClients,
      delta: kpis.convertedClientsDelta,
      helper: 'Engaged Expath consultancy',
      icon: CheckCircle2,
      accent: 'emerald',
      to: '/admin/leads',
    },
    {
      label: 'Lead Conversion Rate',
      value: `${kpis.conversionRate}%`,
      helper: 'Converted ÷ period leads',
      icon: TrendingUp,
      accent: 'emerald',
      to: '/admin/leads',
    },
    {
      label: 'Pending Follow-ups',
      value: kpis.pendingFollowUps,
      helper: 'Open scheduled tasks',
      icon: CalendarClock,
      accent: 'navy',
      to: '/admin/follow-ups',
    },
    {
      label: 'Overdue Follow-ups',
      value: kpis.overdueFollowUps,
      helper: 'Past due in Asia/Manila',
      icon: AlertCircle,
      accent: kpis.overdueFollowUps > 0 ? 'rose' : 'navy',
      to: '/admin/follow-ups',
    },
    {
      label: 'Published Testimonials',
      value: kpis.publishedTestimonials,
      helper: 'Live on public website',
      icon: MessageSquareQuote,
      accent: 'navy',
      to: '/admin/testimonials',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Filter & Quick Actions Header */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          {DATE_PRESETS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setPreset(opt.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                preset === opt.value
                  ? 'bg-[#101C34] text-white dark:bg-[#F5C400] dark:text-[#101C34]'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {opt.label}
            </button>
          ))}
          {preset === 'custom' ? (
            <div className="flex items-center gap-2 ml-1">
              <input
                type="date"
                aria-label="Custom start date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="h-8 px-2 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
              <span className="text-xs text-slate-400">to</span>
              <input
                type="date"
                aria-label="Custom end date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="h-8 px-2 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/admin/leads?new=1')}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:hover:bg-[#E0B200] text-white dark:text-[#101C34] text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Lead</span>
          </button>
          {permissions.canEditTestimonials ? (
            <button
              type="button"
              onClick={() => navigate('/admin/testimonials?new=1')}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors cursor-pointer"
            >
              <MessageSquareQuote size={14} />
              <span>Add Testimonial</span>
            </button>
          ) : null}
          {permissions.canExportBulkData ? (
            <button
              type="button"
              onClick={handleQuickExport}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium transition-colors cursor-pointer"
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* 9 Real KPI Cards */}
      <section aria-label="Key operational metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                to={card.to}
                className="group bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 hover:border-[#101C34]/30 dark:hover:border-[#F5C400]/40 rounded-xl p-5 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {card.label}
                    </p>
                    <p className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums text-[#101C34] dark:text-white">
                      {card.value}
                    </p>
                  </div>
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      card.accent === 'amber'
                        ? 'bg-[#F5C400]/20 text-[#8A6B00] dark:text-[#F5C400]'
                        : card.accent === 'rose'
                          ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                          : card.accent === 'emerald'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                            : 'bg-slate-100 dark:bg-slate-800 text-[#101C34] dark:text-slate-200'
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">{card.helper}</span>
                  {card.delta !== undefined && card.delta !== null ? (
                    <span
                      className={`inline-flex items-center gap-0.5 font-semibold tabular-nums ${
                        card.delta >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {card.delta >= 0 ? (
                        <ArrowUpRight size={13} />
                      ) : (
                        <ArrowDownRight size={13} />
                      )}
                      {Math.abs(card.delta)}%
                    </span>
                  ) : null}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inquiry & Lead Trends */}
        <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#101C34] dark:text-white">
                Inquiry & Lead Trends
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real submission volume over {bounds.label.toLowerCase()}
              </p>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-md">
              {(['daily', 'weekly', 'monthly'] as TrendGranularity[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGranularity(g)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded capitalize cursor-pointer ${
                    granularity === g
                      ? 'bg-white dark:bg-slate-700 text-[#101C34] dark:text-white shadow-2xs'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          {trendData.length === 0 ? (
            <div className="h-60 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
              No inquiries or leads recorded in this date range yet.
            </div>
          ) : (
            <div className="h-60 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240}>
                <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="inquiries"
                    name="Inquiries"
                    stroke="#101C34"
                    fill="#101C34"
                    fillOpacity={0.14}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="leads"
                    name="Leads"
                    stroke="#D4A600"
                    fill="#F5C400"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Lead Conversion Funnel */}
        <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-[#101C34] dark:text-white">
              Lead Pipeline Distribution
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active leads across all seven Expath CRM stages
            </p>
          </div>
          {leads.filter((l) => !l.archived).length === 0 ? (
            <div className="h-60 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
              Convert an inquiry or create a manual lead to populate the pipeline chart.
            </div>
          ) : (
            <div className="h-60 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240}>
                <BarChart data={funnelData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" name="Leads" fill="#101C34" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Inquiries by Visa Service */}
        <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-[#101C34] dark:text-white">
              Inquiries by Visa Service
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Breakdown across SRRV, 13A, 9G, 9A, MR, Downgrade, and ECC
            </p>
          </div>
          {serviceBreakdown.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
              No service inquiry data for this period.
            </div>
          ) : (
            <div className="space-y-3">
              {serviceBreakdown.map((row) => {
                const maxCount = serviceBreakdown[0]?.count || 1;
                const pct = Math.round((row.count / maxCount) * 100);
                return (
                  <div key={row.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200 truncate pr-3">
                        {row.name}
                      </span>
                      <span className="font-semibold tabular-nums text-[#101C34] dark:text-white">
                        {row.count}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#101C34] dark:bg-[#F5C400]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Lead Sources Breakdown */}
        <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-[#101C34] dark:text-white">
              Acquisition & Lead Sources
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Attributed from UTM parameters and referring pages
            </p>
          </div>
          {sourceBreakdown.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
              No acquisition source data recorded in this period.
            </div>
          ) : (
            <div className="space-y-3">
              {sourceBreakdown.map((row) => {
                const maxCount = sourceBreakdown[0]?.count || 1;
                const pct = Math.round((row.count / maxCount) * 100);
                return (
                  <div key={row.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200 truncate pr-3">
                        {row.name}
                      </span>
                      <span className="font-semibold tabular-nums text-[#101C34] dark:text-white">
                        {row.count}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Operational Action Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Inquiries */}
        <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#101C34] dark:text-white">
              Recent Inquiries
            </h2>
            <Link
              to="/admin/inquiries"
              className="text-xs font-medium text-blue-600 dark:text-blue-400 inline-flex items-center gap-1 hover:underline"
            >
              <span>View all</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          {inquiries.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Website consultation inquiries will appear here in real time.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {inquiries.slice(0, 6).map((inq) => (
                <Link
                  key={inq.id}
                  to={`/admin/inquiries/${inq.id}`}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {inq.status === 'new' ? (
                        <span
                          aria-label="Unread"
                          className="w-2 h-2 rounded-full bg-[#F5C400] shrink-0"
                        />
                      ) : null}
                      <p
                        className={`text-sm truncate ${
                          inq.status === 'new'
                            ? 'font-semibold text-[#101C34] dark:text-white'
                            : 'font-medium text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {inq.fullName}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {inq.service} · {inq.referenceId}
                    </p>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <span
                      className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded border ${
                        INQUIRY_STATUS_META[inq.status].badgeClass
                      }`}
                    >
                      {INQUIRY_STATUS_META[inq.status].label}
                    </span>
                    <p className="text-[11px] text-slate-400">
                      {formatDateTimeInTimezone(toMillis(inq.createdAt), tz)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Upcoming & Overdue Follow-ups */}
        <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#101C34] dark:text-white">
              Upcoming & Overdue Follow-ups
            </h2>
            <Link
              to="/admin/follow-ups"
              className="text-xs font-medium text-blue-600 dark:text-blue-400 inline-flex items-center gap-1 hover:underline"
            >
              <span>Manage</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          {priorityFollowUps.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No pending follow-ups scheduled. Schedule follow-ups from any lead profile.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {priorityFollowUps.map(({ item, bucket }) => (
                <Link
                  key={item.id}
                  to={`/admin/leads/${item.leadId}`}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#101C34] dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {item.leadName} · {item.assignedToName || item.assignedTo || 'Unassigned'}
                    </p>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <span
                      className={`inline-block px-2 py-0.5 text-[11px] font-semibold rounded border ${
                        bucket === 'overdue'
                          ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
                          : bucket === 'today'
                            ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                            : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {bucket === 'overdue' ? 'Overdue' : bucket === 'today' ? 'Today' : 'Upcoming'}
                    </span>
                    <p className="text-[11px] text-slate-400">
                      {formatDateTimeInTimezone(item.dueAt, tz)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recently Updated Leads */}
        <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#101C34] dark:text-white">
              Recently Updated Leads
            </h2>
            <Link
              to="/admin/leads"
              className="text-xs font-medium text-blue-600 dark:text-blue-400 inline-flex items-center gap-1 hover:underline"
            >
              <span>Open pipeline</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          {leads.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No leads in the pipeline yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {leads.slice(0, 5).map((lead) => (
                <Link
                  key={lead.id}
                  to={`/admin/leads/${lead.id}`}
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#101C34] dark:text-white truncate">
                      {lead.fullName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                      {lead.service} · {lead.assignedToName || 'Unassigned'}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[11px] font-medium rounded border shrink-0 ${
                      LEAD_STAGE_MAP[lead.stage].badgeClass
                    }`}
                  >
                    {LEAD_STAGE_MAP[lead.stage].label}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recent Activity Feed */}
        <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#101C34] dark:text-white">
              Recent Activity
            </h2>
            <Link
              to="/admin/activity"
              className="text-xs font-medium text-blue-600 dark:text-blue-400 inline-flex items-center gap-1 hover:underline"
            >
              <span>Audit log</span>
              <ArrowRight size={13} />
            </Link>
          </div>
          {activityLogs.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Administrative actions and CRM updates will appear here.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {activityLogs.slice(0, 6).map((log) => (
                <div key={log.id} className="px-5 py-3">
                  <p className="text-xs text-slate-800 dark:text-slate-200">{log.summary}</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {log.actorName} · {formatDateTimeInTimezone(toMillis(log.createdAt), tz)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
