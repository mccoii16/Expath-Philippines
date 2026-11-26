import {
  DEFAULT_TIMEZONE,
  LEAD_STAGES,
  toMillis,
  type FollowUpRecord,
  type InquiryRecord,
  type LeadRecord,
  type TestimonialRecord,
} from './crmTypes';

export type DateRangePreset =
  | 'today'
  | 'last_7_days'
  | 'last_30_days'
  | 'this_month'
  | 'last_month'
  | 'this_year'
  | 'all_time'
  | 'custom';

export type TrendGranularity = 'daily' | 'weekly' | 'monthly';

export interface DateBounds {
  startMs: number;
  endMs: number;
  prevStartMs: number;
  prevEndMs: number;
  label: string;
}

export function resolveDateBounds(
  preset: DateRangePreset,
  now: Date = new Date(),
  customStart?: string,
  customEnd?: string
): DateBounds {
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  ).getTime();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0
  ).getTime();

  const DAY_MS = 24 * 60 * 60 * 1000;

  if (preset === 'today') {
    return {
      startMs: startOfToday,
      endMs: endOfToday,
      prevStartMs: startOfToday - DAY_MS,
      prevEndMs: startOfToday - 1,
      label: 'Today',
    };
  }

  if (preset === 'last_7_days') {
    const startMs = startOfToday - 6 * DAY_MS;
    const span = endOfToday - startMs + 1;
    return {
      startMs,
      endMs: endOfToday,
      prevStartMs: startMs - span,
      prevEndMs: startMs - 1,
      label: 'Last 7 days',
    };
  }

  if (preset === 'last_30_days') {
    const startMs = startOfToday - 29 * DAY_MS;
    const span = endOfToday - startMs + 1;
    return {
      startMs,
      endMs: endOfToday,
      prevStartMs: startMs - span,
      prevEndMs: startMs - 1,
      label: 'Last 30 days',
    };
  }

  if (preset === 'this_month') {
    const startMs = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0).getTime();
    const prevStartMs = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0).getTime();
    const prevEndMs = startMs - 1;
    return {
      startMs,
      endMs: endOfToday,
      prevStartMs,
      prevEndMs,
      label: 'This month',
    };
  }

  if (preset === 'last_month') {
    const startMs = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0).getTime();
    const endMs = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999).getTime();
    const prevStartMs = new Date(now.getFullYear(), now.getMonth() - 2, 1, 0, 0, 0, 0).getTime();
    const prevEndMs = startMs - 1;
    return {
      startMs,
      endMs,
      prevStartMs,
      prevEndMs,
      label: 'Last month',
    };
  }

  if (preset === 'this_year') {
    const startMs = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0).getTime();
    const prevStartMs = new Date(now.getFullYear() - 1, 0, 1, 0, 0, 0, 0).getTime();
    const prevEndMs = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999).getTime();
    return {
      startMs,
      endMs: endOfToday,
      prevStartMs,
      prevEndMs,
      label: 'This year',
    };
  }

  if (preset === 'custom' && customStart && customEnd) {
    const parsedStart = new Date(`${customStart}T00:00:00`).getTime();
    const parsedEnd = new Date(`${customEnd}T23:59:59.999`).getTime();
    if (!Number.isNaN(parsedStart) && !Number.isNaN(parsedEnd) && parsedEnd >= parsedStart) {
      const span = parsedEnd - parsedStart + 1;
      return {
        startMs: parsedStart,
        endMs: parsedEnd,
        prevStartMs: parsedStart - span,
        prevEndMs: parsedStart - 1,
        label: `${customStart} to ${customEnd}`,
      };
    }
  }

  return {
    startMs: 0,
    endMs: endOfToday,
    prevStartMs: 0,
    prevEndMs: 0,
    label: 'All time',
  };
}

export function computePeriodDelta(current: number, previous: number): number | null {
  if (previous === 0 && current === 0) return 0;
  if (previous === 0) return null; // Avoid misleading infinite percentage when baseline is 0
  return Math.round(((current - previous) / previous) * 100);
}

export type FollowUpBucket = 'overdue' | 'today' | 'upcoming' | 'completed' | 'cancelled';

export function getDateKeyInTimezone(date: Date, timeZone: string = DEFAULT_TIMEZONE): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

export function classifyFollowUp(
  followUp: Pick<FollowUpRecord, 'status' | 'dueAt'>,
  now: Date = new Date(),
  timeZone: string = DEFAULT_TIMEZONE
): FollowUpBucket {
  if (followUp.status === 'completed') return 'completed';
  if (followUp.status === 'cancelled') return 'cancelled';

  const dueDate = new Date(followUp.dueAt);
  if (Number.isNaN(dueDate.getTime())) return 'upcoming';

  const todayKey = getDateKeyInTimezone(now, timeZone);
  const dueKey = getDateKeyInTimezone(dueDate, timeZone);

  if (dueKey < todayKey) return 'overdue';
  if (dueKey === todayKey) {
    return dueDate.getTime() < now.getTime() ? 'overdue' : 'today';
  }
  return 'upcoming';
}

export function formatDateTimeInTimezone(
  value: string | Date | number | null | undefined,
  timeZone: string = DEFAULT_TIMEZONE
): string {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PH', {
    timeZone,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(
  value: string | Date | number | null | undefined,
  timeZone: string = DEFAULT_TIMEZONE
): string {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PH', {
    timeZone,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export interface DashboardKpis {
  totalInquiries: number;
  totalInquiriesDelta: number | null;
  newInquiries: number;
  activeLeads: number;
  activeLeadsDelta: number | null;
  consultationsScheduled: number;
  convertedClients: number;
  convertedClientsDelta: number | null;
  conversionRate: number;
  pendingFollowUps: number;
  overdueFollowUps: number;
  publishedTestimonials: number;
}

export function computeDashboardKpis(params: {
  inquiries: InquiryRecord[];
  leads: LeadRecord[];
  followUps: FollowUpRecord[];
  testimonials: TestimonialRecord[];
  bounds: DateBounds;
  now?: Date;
  timeZone?: string;
}): DashboardKpis {
  const { inquiries, leads, followUps, testimonials, bounds } = params;
  const now = params.now ?? new Date();
  const tz = params.timeZone ?? DEFAULT_TIMEZONE;

  const inCurrent = (ms: number) =>
    bounds.startMs === 0 ? ms <= bounds.endMs : ms >= bounds.startMs && ms <= bounds.endMs;
  const inPrev = (ms: number) =>
    bounds.prevEndMs > 0 && ms >= bounds.prevStartMs && ms <= bounds.prevEndMs;

  const currentInquiries = inquiries.filter(
    (i) => i.status !== 'spam' && inCurrent(toMillis(i.createdAt))
  );
  const prevInquiries = inquiries.filter(
    (i) => i.status !== 'spam' && inPrev(toMillis(i.createdAt))
  );

  const newInquiries = inquiries.filter((i) => i.status === 'new').length;

  const activeLeadsList = leads.filter(
    (l) => !l.archived && l.stage !== 'converted' && l.stage !== 'lost'
  );
  const currentLeads = leads.filter((l) => !l.archived && inCurrent(toMillis(l.createdAt)));
  const prevLeads = leads.filter((l) => !l.archived && inPrev(toMillis(l.createdAt)));

  const consultationsScheduled = leads.filter(
    (l) => !l.archived && l.stage === 'consultation_scheduled'
  ).length;

  const currentConverted = currentLeads.filter((l) => l.stage === 'converted').length;
  const prevConverted = prevLeads.filter((l) => l.stage === 'converted').length;

  const conversionRate =
    currentLeads.length > 0
      ? Math.round((currentConverted / currentLeads.length) * 1000) / 10
      : 0;

  let pendingFollowUps = 0;
  let overdueFollowUps = 0;
  for (const fu of followUps) {
    const bucket = classifyFollowUp(fu, now, tz);
    if (bucket === 'overdue') {
      overdueFollowUps += 1;
      pendingFollowUps += 1;
    } else if (bucket === 'today' || bucket === 'upcoming') {
      pendingFollowUps += 1;
    }
  }

  const publishedTestimonials = testimonials.filter((t) => t.status === 'published').length;

  return {
    totalInquiries: currentInquiries.length,
    totalInquiriesDelta:
      bounds.prevEndMs > 0
        ? computePeriodDelta(currentInquiries.length, prevInquiries.length)
        : null,
    newInquiries,
    activeLeads: activeLeadsList.length,
    activeLeadsDelta:
      bounds.prevEndMs > 0
        ? computePeriodDelta(currentLeads.length, prevLeads.length)
        : null,
    consultationsScheduled,
    convertedClients: currentConverted,
    convertedClientsDelta:
      bounds.prevEndMs > 0
        ? computePeriodDelta(currentConverted, prevConverted)
        : null,
    conversionRate,
    pendingFollowUps,
    overdueFollowUps,
    publishedTestimonials,
  };
}

export interface TrendPoint {
  label: string;
  inquiries: number;
  leads: number;
}

export function buildTrendSeries(
  inquiries: InquiryRecord[],
  leads: LeadRecord[],
  granularity: TrendGranularity,
  bounds: DateBounds,
  timeZone: string = DEFAULT_TIMEZONE
): TrendPoint[] {
  const validInquiries = inquiries.filter((i) => {
    const ms = toMillis(i.createdAt);
    return i.status !== 'spam' && ms >= bounds.startMs && ms <= bounds.endMs;
  });
  const validLeads = leads.filter((l) => {
    const ms = toMillis(l.createdAt);
    return !l.archived && ms >= bounds.startMs && ms <= bounds.endMs;
  });

  const bucketKey = (ms: number): string => {
    const d = new Date(ms);
    if (granularity === 'monthly') {
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    }
    if (granularity === 'weekly') {
      const startOfWeek = new Date(d);
      const day = startOfWeek.getDay();
      startOfWeek.setDate(startOfWeek.getDate() - day);
      return getDateKeyInTimezone(startOfWeek, timeZone);
    }
    return getDateKeyInTimezone(d, timeZone);
  };

  const map = new Map<string, { inquiries: number; leads: number }>();

  for (const inq of validInquiries) {
    const key = bucketKey(toMillis(inq.createdAt));
    const entry = map.get(key) ?? { inquiries: 0, leads: 0 };
    entry.inquiries += 1;
    map.set(key, entry);
  }

  for (const lead of validLeads) {
    const key = bucketKey(toMillis(lead.createdAt));
    const entry = map.get(key) ?? { inquiries: 0, leads: 0 };
    entry.leads += 1;
    map.set(key, entry);
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, counts]) => ({
      label: key,
      inquiries: counts.inquiries,
      leads: counts.leads,
    }));
}

export function buildCategoryBreakdown(
  items: { key: string }[]
): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const label = item.key.trim() || 'Unspecified';
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function buildLeadFunnel(leads: LeadRecord[]): { stage: string; count: number }[] {
  const active = leads.filter((l) => !l.archived);
  return LEAD_STAGES.map((stage) => ({
    stage: stage.shortLabel,
    count: active.filter((l) => l.stage === stage.key).length,
  }));
}
