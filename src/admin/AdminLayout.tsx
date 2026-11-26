import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Kanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Moon,
  Search,
  Settings,
  ShieldCheck,
  Sun,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAdminAuth } from './AdminAuthContext';
import { useAdminData } from './AdminDataContext';
import { classifyFollowUp, formatDateTimeInTimezone } from '../lib/crmAnalytics';
import { formatRoleLabel } from '../lib/crmPermissions';
import { markAllNotificationsRead, markNotificationRead } from '../lib/crmService';
import { DEFAULT_TIMEZONE, toMillis } from '../lib/crmTypes';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
  badge?: number;
  badgeTone?: 'amber' | 'red';
  visible?: boolean;
}

const ROUTE_TITLES: { prefix: string; title: string; breadcrumb: string }[] = [
  { prefix: '/admin/inquiries/', title: 'Inquiry Details', breadcrumb: 'Workspace / Inquiries' },
  { prefix: '/admin/inquiries', title: 'Inquiries', breadcrumb: 'Workspace / Inquiries' },
  { prefix: '/admin/leads/', title: 'Lead Profile', breadcrumb: 'Workspace / Leads' },
  { prefix: '/admin/leads', title: 'Leads & Pipeline', breadcrumb: 'Workspace / Leads' },
  { prefix: '/admin/follow-ups', title: 'Follow-ups', breadcrumb: 'Workspace / Follow-ups' },
  {
    prefix: '/admin/testimonials',
    title: 'Testimonials',
    breadcrumb: 'Content Management / Testimonials',
  },
  {
    prefix: '/admin/integrations',
    title: 'Integrations',
    breadcrumb: 'Administration / Integrations',
  },
  {
    prefix: '/admin/settings/users',
    title: 'User Management',
    breadcrumb: 'Administration / Users',
  },
  { prefix: '/admin/settings', title: 'Settings', breadcrumb: 'Administration / Settings' },
  { prefix: '/admin/activity', title: 'Activity Logs', breadcrumb: 'Administration / Activity' },
  { prefix: '/admin', title: 'Overview', breadcrumb: 'Workspace / Overview' },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { crmUser, permissions, theme, setTheme, logout } = useAdminAuth();
  const { inquiries, leads, followUps, testimonials, notifications, dataError } = useAdminData();
  const location = useLocation();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);
  const tz = crmUser?.timezone || DEFAULT_TIMEZONE;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const newInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === 'new').length,
    [inquiries]
  );

  const overdueFollowUpsCount = useMemo(
    () =>
      followUps.filter((f) => classifyFollowUp(f, new Date(), tz) === 'overdue').length,
    [followUps, tz]
  );

  const relevantNotifications = useMemo(() => {
    const myEmail = crmUser?.email.toLowerCase() ?? '';
    return notifications.filter(
      (n) => !n.targetEmail || n.targetEmail.toLowerCase() === myEmail
    );
  }, [notifications, crmUser?.email]);

  const unreadNotifCount = useMemo(() => {
    const myEmail = crmUser?.email.toLowerCase() ?? '';
    const unreadStored = relevantNotifications.filter(
      (n) => !n.readByEmails.includes(myEmail)
    ).length;
    return unreadStored + (newInquiriesCount > 0 ? 1 : 0) + (overdueFollowUpsCount > 0 ? 1 : 0);
  }, [relevantNotifications, crmUser?.email, newInquiriesCount, overdueFollowUpsCount]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { inquiries: [], leads: [], followUps: [], testimonials: [] };
    return {
      inquiries: inquiries
        .filter(
          (i) =>
            i.fullName.toLowerCase().includes(q) ||
            i.email.toLowerCase().includes(q) ||
            i.referenceId.toLowerCase().includes(q) ||
            i.service.toLowerCase().includes(q)
        )
        .slice(0, 5),
      leads: leads
        .filter(
          (l) =>
            l.fullName.toLowerCase().includes(q) ||
            l.email.toLowerCase().includes(q) ||
            l.service.toLowerCase().includes(q)
        )
        .slice(0, 5),
      followUps: followUps
        .filter(
          (f) =>
            f.title.toLowerCase().includes(q) ||
            f.leadName.toLowerCase().includes(q)
        )
        .slice(0, 4),
      testimonials: testimonials
        .filter(
          (t) =>
            t.clientName.toLowerCase().includes(q) ||
            t.quote.toLowerCase().includes(q) ||
            t.service.toLowerCase().includes(q)
        )
        .slice(0, 4),
    };
  }, [searchQuery, inquiries, leads, followUps, testimonials]);

  const pageMeta =
    ROUTE_TITLES.find((r) => location.pathname.startsWith(r.prefix)) ??
    ROUTE_TITLES[ROUTE_TITLES.length - 1];

  const workspaceItems: NavItem[] = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    {
      to: '/admin/inquiries',
      label: 'Inquiries',
      icon: Inbox,
      badge: newInquiriesCount > 0 ? newInquiriesCount : undefined,
      badgeTone: 'amber',
    },
    { to: '/admin/leads', label: 'Leads & Pipeline', icon: Kanban },
    {
      to: '/admin/follow-ups',
      label: 'Follow-ups',
      icon: CalendarClock,
      badge: overdueFollowUpsCount > 0 ? overdueFollowUpsCount : undefined,
      badgeTone: 'red',
    },
  ];

  const contentItems: NavItem[] = [
    { to: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  ];

  const adminItems: NavItem[] = [
    {
      to: '/admin/integrations',
      label: 'Integrations',
      icon: Workflow,
      visible: permissions.canManageIntegrations || crmUser?.role === 'admin',
    },
    {
      to: '/admin/settings/users',
      label: 'Users',
      icon: Users,
      visible: permissions.canManageUsers,
    },
    { to: '/admin/activity', label: 'Activity Logs', icon: Activity, visible: true },
    { to: '/admin/settings', label: 'Settings', icon: Settings, end: true, visible: true },
  ].filter((item) => item.visible !== false);

  const isDark = theme === 'dark';

  const renderNavSection = (title: string, items: NavItem[]) => (
    <div className="space-y-1">
      {!collapsed ? (
        <p className="px-3 pt-4 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
          {title}
        </p>
      ) : (
        <div className="my-3 border-t border-white/10" />
      )}
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white/12 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
              } ${collapsed ? 'justify-center px-2' : ''}`
            }
          >
            <Icon size={17} className="shrink-0" aria-hidden="true" />
            {!collapsed ? (
              <>
                <span className="truncate flex-1">{item.label}</span>
                {item.badge !== undefined ? (
                  <span
                    className={`px-1.5 py-0.5 text-[11px] font-semibold rounded-full tabular-nums ${
                      item.badgeTone === 'red'
                        ? 'bg-rose-500/20 text-rose-200 border border-rose-400/30'
                        : 'bg-[#F5C400] text-[#101C34]'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </>
            ) : null}
          </NavLink>
        );
      })}
    </div>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#101C34] text-white">
      <div
        className={`h-16 px-4 border-b border-white/10 flex items-center ${
          collapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        {!collapsed ? (
          <Link to="/admin" className="flex items-center gap-2.5 min-w-0">
            <BrandLogo variant="light" size="compact" />
          </Link>
        ) : (
          <Link
            to="/admin"
            aria-label="Expath Management Portal Home"
            className="w-8 h-8 rounded bg-[#F5C400] text-[#101C34] font-bold text-sm flex items-center justify-center"
          >
            E
          </Link>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:inline-flex items-center justify-center w-7 h-7 rounded text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation drawer"
          className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-3">
        {renderNavSection('Workspace', workspaceItems)}
        {renderNavSection('Content Management', contentItems)}
        {renderNavSection('Administration', adminItems)}
      </nav>

      <div className="p-3 border-t border-white/10">
        {!collapsed ? (
          <div className="px-2.5 py-2 rounded-md bg-white/[0.05] flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#F5C400]/20 text-[#F5C400] border border-[#F5C400]/40 flex items-center justify-center text-xs font-semibold shrink-0">
              {(crmUser?.name || crmUser?.email || 'U').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {crmUser?.name || 'Authorized Staff'}
              </p>
              <p className="text-[11px] text-slate-300 truncate">
                {crmUser ? formatRoleLabel(crmUser.role) : ''}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div
              title={crmUser?.name || crmUser?.email}
              className="w-8 h-8 rounded-full bg-[#F5C400]/20 text-[#F5C400] border border-[#F5C400]/40 flex items-center justify-center text-xs font-semibold"
            >
              {(crmUser?.name || 'U').slice(0, 2).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="min-h-screen flex bg-[#F5F6F8] dark:bg-[#0B1220] text-[#111827] dark:text-slate-100 transition-colors">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex flex-col shrink-0 border-r border-slate-200/80 dark:border-slate-800 transition-all duration-200 ${
            collapsed ? 'w-[72px]' : 'w-64'
          }`}
        >
          <div className="sticky top-0 h-screen">{sidebarContent}</div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10">
              {sidebarContent}
            </aside>
          </div>
        ) : null}

        {/* Main Column */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Top Bar */}
          <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#101828]/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open admin navigation"
                className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Menu size={18} />
              </button>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {pageMeta.breadcrumb}
                </p>
                <h1 className="text-base sm:text-lg font-semibold text-[#101C34] dark:text-white tracking-tight truncate">
                  {pageMeta.title}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              {/* Global Search Trigger */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search workspace"
                className="inline-flex items-center gap-2 h-9 px-3 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white text-sm transition-colors cursor-pointer"
              >
                <Search size={15} aria-hidden="true" />
                <span className="hidden md:inline">Search records...</span>
                <kbd className="hidden md:inline-flex items-center px-1.5 py-0.5 text-[10px] font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded">
                  ⌘K
                </kbd>
              </button>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
              </button>

              {/* Notifications Dropdown */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  aria-label="Open notifications"
                  aria-expanded={notifOpen}
                  className="relative inline-flex items-center justify-center w-9 h-9 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Bell size={16} />
                  {unreadNotifCount > 0 ? (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F5C400] text-[#101C34] text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {unreadNotifCount > 9 ? '9+' : unreadNotifCount}
                    </span>
                  ) : null}
                </button>

                {notifOpen ? (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl overflow-hidden z-40">
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#101C34] dark:text-white">
                        Notifications
                      </span>
                      {relevantNotifications.length > 0 && crmUser ? (
                        <button
                          type="button"
                          onClick={() =>
                            void markAllNotificationsRead(relevantNotifications, crmUser.email)
                          }
                          className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          Mark all read
                        </button>
                      ) : null}
                    </div>
                    <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {newInquiriesCount > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            navigate('/admin/inquiries');
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                        >
                          <p className="text-xs font-semibold text-[#8A6B00] dark:text-[#F5C400]">
                            New Inquiries Waiting
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                            {newInquiriesCount} unread consultation{' '}
                            {newInquiriesCount === 1 ? 'inquiry' : 'inquiries'} ready for review.
                          </p>
                        </button>
                      ) : null}
                      {overdueFollowUpsCount > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            navigate('/admin/follow-ups');
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                        >
                          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                            Overdue Follow-ups
                          </p>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                            {overdueFollowUpsCount} scheduled{' '}
                            {overdueFollowUpsCount === 1 ? 'task is' : 'tasks are'} past due.
                          </p>
                        </button>
                      ) : null}
                      {relevantNotifications.slice(0, 10).map((n) => {
                        const isRead = crmUser
                          ? n.readByEmails.includes(crmUser.email.toLowerCase())
                          : true;
                        return (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              if (crmUser && !isRead) {
                                void markNotificationRead(n, crmUser.email);
                              }
                              setNotifOpen(false);
                              if (n.link) navigate(n.link);
                            }}
                            className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer ${
                              !isRead ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                                {n.title}
                              </p>
                              {!isRead ? (
                                <span className="w-2 h-2 rounded-full bg-[#F5C400] shrink-0 mt-1" />
                              ) : null}
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                              {n.body}
                            </p>
                            <p className="text-[11px] text-slate-400 mt-1">
                              {formatDateTimeInTimezone(toMillis(n.createdAt), tz)}
                            </p>
                          </button>
                        );
                      })}
                      {newInquiriesCount === 0 &&
                      overdueFollowUpsCount === 0 &&
                      relevantNotifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                          You are all caught up. Real operational alerts will appear here.
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Profile Menu */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((o) => !o)}
                  aria-label="Open account menu"
                  aria-expanded={profileOpen}
                  className="inline-flex items-center gap-2 h-9 pl-2 pr-2.5 rounded-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-full bg-[#101C34] text-[#F5C400] text-[11px] font-semibold flex items-center justify-center">
                    {(crmUser?.name || 'U').slice(0, 2).toUpperCase()}
                  </span>
                  <span className="hidden sm:inline text-xs font-medium text-slate-700 dark:text-slate-200 max-w-[120px] truncate">
                    {crmUser?.name || crmUser?.email}
                  </span>
                </button>

                {profileOpen ? (
                  <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl overflow-hidden z-40">
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {crmUser?.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {crmUser?.email}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded bg-[#101C34]/10 dark:bg-white/10 text-[#101C34] dark:text-[#F5C400]">
                        <ShieldCheck size={12} />
                        {crmUser ? formatRoleLabel(crmUser.role) : ''}
                      </span>
                    </div>
                    <div className="p-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate('/admin/settings');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer"
                      >
                        <Settings size={15} />
                        <span>Profile & Settings</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          void logout().then(() => navigate('/admin/login', { replace: true }));
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md cursor-pointer"
                      >
                        <LogOut size={15} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </header>

          {dataError ? (
            <div
              role="alert"
              className="mx-4 sm:mx-6 mt-4 px-4 py-3 rounded-md border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-sm"
            >
              {dataError}
            </div>
          ) : null}

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
            {children}
          </main>
        </div>

        {/* Global Search Modal */}
        {searchOpen ? (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
            <div
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
              onClick={() => setSearchOpen(false)}
              aria-hidden="true"
            />
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Global workspace search"
              className="relative w-full max-w-xl bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden z-10"
            >
              <div className="flex items-center gap-3 px-4 h-13 border-b border-slate-200 dark:border-slate-700">
                <Search size={17} className="text-slate-400 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search inquiries, leads, follow-ups, or testimonials..."
                  className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none py-3"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="max-h-96 overflow-y-auto p-3 space-y-4">
                {!searchQuery.trim() ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 px-2 py-6 text-center">
                    Type a client name, email, reference ID, or visa service to jump directly to a
                    record.
                  </p>
                ) : (
                  <>
                    {searchResults.inquiries.length > 0 ? (
                      <div>
                        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Inquiries
                        </p>
                        {searchResults.inquiries.map((inq) => (
                          <button
                            key={inq.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery('');
                              navigate(`/admin/inquiries/${inq.id}`);
                            }}
                            className="w-full text-left px-2.5 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                {inq.fullName}
                              </p>
                              <p className="text-xs text-slate-500 truncate">
                                {inq.referenceId} · {inq.service}
                              </p>
                            </div>
                            <span className="text-[11px] text-slate-400 shrink-0">{inq.status}</span>
                          </button>
                        ))}
                      </div>
                    ) : null}

                    {searchResults.leads.length > 0 ? (
                      <div>
                        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Leads
                        </p>
                        {searchResults.leads.map((lead) => (
                          <button
                            key={lead.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery('');
                              navigate(`/admin/leads/${lead.id}`);
                            }}
                            className="w-full text-left px-2.5 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                                {lead.fullName}
                              </p>
                              <p className="text-xs text-slate-500 truncate">{lead.service}</p>
                            </div>
                            <span className="text-[11px] text-slate-400 shrink-0">
                              {lead.stage.replace(/_/g, ' ')}
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : null}

                    {searchResults.followUps.length > 0 ? (
                      <div>
                        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Follow-ups
                        </p>
                        {searchResults.followUps.map((fu) => (
                          <button
                            key={fu.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery('');
                              navigate('/admin/follow-ups');
                            }}
                            className="w-full text-left px-2.5 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {fu.title}
                            </p>
                            <p className="text-xs text-slate-500 truncate">{fu.leadName}</p>
                          </button>
                        ))}
                      </div>
                    ) : null}

                    {searchResults.testimonials.length > 0 ? (
                      <div>
                        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Testimonials
                        </p>
                        {searchResults.testimonials.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => {
                              setSearchOpen(false);
                              setSearchQuery('');
                              navigate('/admin/testimonials');
                            }}
                            className="w-full text-left px-2.5 py-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                              {t.clientName}
                            </p>
                            <p className="text-xs text-slate-500 truncate">{t.service}</p>
                          </button>
                        ))}
                      </div>
                    ) : null}

                    {searchResults.inquiries.length === 0 &&
                    searchResults.leads.length === 0 &&
                    searchResults.followUps.length === 0 &&
                    searchResults.testimonials.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400 px-2 py-6 text-center">
                        No matching records found for “{searchQuery}”.
                      </p>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
