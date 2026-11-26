import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  fetchAllCrmUsers,
  fetchSystemSettings,
  subscribeCollection,
  type ActivityLogRecord,
  type CrmNotification,
  type CrmUser,
  type FollowUpRecord,
  type InquiryRecord,
  type LeadRecord,
  type TestimonialRecord,
} from '../lib/crmService';
import { DEFAULT_SYSTEM_SETTINGS, type SystemSettings } from '../lib/crmTypes';
import { useAdminAuth } from './AdminAuthContext';

interface AdminDataContextValue {
  loading: boolean;
  dataError: string | null;
  inquiries: InquiryRecord[];
  leads: LeadRecord[];
  followUps: FollowUpRecord[];
  testimonials: TestimonialRecord[];
  activityLogs: ActivityLogRecord[];
  notifications: CrmNotification[];
  crmUsers: CrmUser[];
  settings: SystemSettings;
  refreshUsers: () => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const { status } = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [followUps, setFollowUps] = useState<FollowUpRecord[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogRecord[]>([]);
  const [notifications, setNotifications] = useState<CrmNotification[]>([]);
  const [crmUsers, setCrmUsers] = useState<CrmUser[]>([]);
  const [settings, setSettings] = useState<SystemSettings>({
    id: 'workspace',
    ...DEFAULT_SYSTEM_SETTINGS,
    updatedByEmail: '',
    updatedAt: null,
  });

  const refreshUsers = useCallback(async () => {
    try {
      const list = await fetchAllCrmUsers();
      setCrmUsers(list.sort((a, b) => a.name.localeCompare(b.name)));
    } catch (err) {
      console.error('Failed loading CRM users:', err);
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    const latest = await fetchSystemSettings();
    setSettings(latest);
  }, []);

  useEffect(() => {
    if (status !== 'authorized') {
      setLoading(false);
      return;
    }

    setLoading(true);
    setDataError(null);

    let initialLoaded = 0;
    const markLoaded = () => {
      initialLoaded += 1;
      if (initialLoaded >= 4) setLoading(false);
    };

    const handleErr = (err: unknown) => {
      console.error('Workspace subscription error:', err);
      setDataError('Some workspace data could not be loaded. Check your connection or permissions.');
      setLoading(false);
    };

    const unsubs = [
      subscribeCollection<InquiryRecord>(
        'inquiries',
        'createdAt',
        (rows) => {
          setInquiries(rows);
          markLoaded();
        },
        handleErr,
        500
      ),
      subscribeCollection<LeadRecord>(
        'leads',
        'updatedAt',
        (rows) => {
          setLeads(rows);
          markLoaded();
        },
        handleErr,
        500
      ),
      subscribeCollection<FollowUpRecord>(
        'followUps',
        'dueAt',
        (rows) => {
          setFollowUps(rows);
          markLoaded();
        },
        handleErr,
        500
      ),
      subscribeCollection<TestimonialRecord>(
        'testimonials',
        'updatedAt',
        (rows) => {
          setTestimonials(rows);
          markLoaded();
        },
        handleErr,
        200
      ),
      subscribeCollection<ActivityLogRecord>(
        'activityLogs',
        'createdAt',
        setActivityLogs,
        handleErr,
        250
      ),
      subscribeCollection<CrmNotification>(
        'notifications',
        'createdAt',
        setNotifications,
        handleErr,
        80
      ),
    ];

    void refreshUsers();
    void refreshSettings();

    const fallbackTimer = window.setTimeout(() => setLoading(false), 3500);

    return () => {
      window.clearTimeout(fallbackTimer);
      unsubs.forEach((u) => u());
    };
  }, [status, refreshUsers, refreshSettings]);

  const value = useMemo<AdminDataContextValue>(
    () => ({
      loading,
      dataError,
      inquiries,
      leads,
      followUps,
      testimonials,
      activityLogs,
      notifications,
      crmUsers,
      settings,
      refreshUsers,
      refreshSettings,
    }),
    [
      loading,
      dataError,
      inquiries,
      leads,
      followUps,
      testimonials,
      activityLogs,
      notifications,
      crmUsers,
      settings,
      refreshUsers,
      refreshSettings,
    ]
  );

  return (
    <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>
  );
}

export function useAdminData(): AdminDataContextValue {
  const ctx = useContext(AdminDataContext);
  if (!ctx) {
    throw new Error('useAdminData must be used within AdminDataProvider');
  }
  return ctx;
}
