import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAdminAuth } from './AdminAuthContext';
import { useAdminData } from './AdminDataContext';
import { recordSyncJob, saveGoogleSheetsPrepConfig } from '../lib/crmService';
import { toMillis, type IntegrationConfig } from '../lib/crmTypes';
import {
  clearSheetsAccessToken,
  disconnectGoogleSheets,
  getSheetsAccessToken,
  getSheetsSignedInEmail,
  initSheetsAuth,
  signInGoogleSheets,
} from '../lib/googleSheetsAuth';
import {
  syncExpathSpreadsheetDataOnly,
  type SheetSyncResult,
} from '../lib/googleSheetsClient';

export interface SheetsConfigState {
  spreadsheetId: string;
  spreadsheetTitle: string;
  status: IntegrationConfig['status'];
  lastSyncedAt: string;
  syncInquiries: boolean;
  syncLeads: boolean;
  syncFollowUps: boolean;
  syncSummary: boolean;
  includeSensitiveFields: boolean;
}

const DEFAULT_SHEETS_CONFIG: SheetsConfigState = {
  spreadsheetId: '',
  spreadsheetTitle: 'Expath Website Inquiries',
  status: 'not_connected',
  lastSyncedAt: '',
  syncInquiries: true,
  syncLeads: true,
  syncFollowUps: true,
  syncSummary: true,
  includeSensitiveFields: true,
};

interface AdminSheetsSyncContextValue {
  sheetsToken: string | null;
  sheetsEmail: string | null;
  connectingGoogle: boolean;
  config: SheetsConfigState;
  setConfigLocal: (updater: (prev: SheetsConfigState) => SheetsConfigState) => void;
  liveAutoSyncEnabled: boolean;
  autoSyncStatus: 'idle' | 'watching' | 'syncing' | 'error';
  autoSyncError: string | null;
  lastAutoSyncResult: SheetSyncResult | null;
  connectGoogleSheets: () => Promise<{ email: string | null; accessToken: string }>;
  disconnectSheets: () => Promise<void>;
  handleTokenExpired: () => void;
  enableLiveAutoSync: () => void;
  disableLiveAutoSync: () => void;
}

const AdminSheetsSyncContext = createContext<AdminSheetsSyncContextValue | null>(null);

export function AdminSheetsSyncProvider({ children }: { children: ReactNode }) {
  const { actor, permissions, status: authStatus } = useAdminAuth();
  const { inquiries, leads, followUps, loading: dataLoading } = useAdminData();

  // Strictly in-memory Google Sheets OAuth session (never persisted in localStorage/sessionStorage)
  const [sheetsToken, setSheetsToken] = useState<string | null>(() =>
    getSheetsAccessToken()
  );
  const [sheetsEmail, setSheetsEmail] = useState<string | null>(() =>
    getSheetsSignedInEmail()
  );
  const [connectingGoogle, setConnectingGoogle] = useState(false);

  const [config, setConfig] = useState<SheetsConfigState>(DEFAULT_SHEETS_CONFIG);
  const [liveAutoSyncEnabled, setLiveAutoSyncEnabled] = useState(false);
  const [autoSyncStatus, setAutoSyncStatus] = useState<
    'idle' | 'watching' | 'syncing' | 'error'
  >('idle');
  const [autoSyncError, setAutoSyncError] = useState<string | null>(null);
  const [lastAutoSyncResult, setLastAutoSyncResult] = useState<SheetSyncResult | null>(
    null
  );

  // Track last synced dataset fingerprint so auto-sync only fires on real changes
  const lastSyncedFingerprintRef = useRef<string | null>(null);
  const isSyncingRef = useRef(false);

  // Subscribe to Google Sheets OAuth state
  useEffect(() => {
    const unsub = initSheetsAuth(
      (user, token) => {
        setSheetsToken(token);
        setSheetsEmail(user.email ?? null);
      },
      () => {
        setSheetsToken(null);
        setLiveAutoSyncEnabled(false);
        setAutoSyncStatus('idle');
      }
    );
    return unsub;
  }, []);

  // Subscribe to Firestore integrations/google_sheets config in real time
  useEffect(() => {
    if (authStatus !== 'authorized') return;
    const unsub = onSnapshot(
      doc(db, 'integrations', 'google_sheets'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<IntegrationConfig>;
          setConfig({
            spreadsheetId: data.spreadsheetId || '',
            spreadsheetTitle: data.spreadsheetTitle || 'Expath Website Inquiries',
            status:
              data.status || (data.spreadsheetId ? 'configured' : 'not_connected'),
            lastSyncedAt: data.lastSyncedAt || '',
            syncInquiries: data.syncInquiries ?? true,
            syncLeads: data.syncLeads ?? true,
            syncFollowUps: data.syncFollowUps ?? true,
            syncSummary: data.syncSummary ?? true,
            includeSensitiveFields: data.includeSensitiveFields ?? true,
          });
        }
      },
      () => {}
    );
    return unsub;
  }, [authStatus]);

  // Deterministic fingerprint of current Firestore CRM dataset
  const dataFingerprint = useMemo(() => {
    const inqKey = inquiries
      .map((i) => `${i.id}:${i.status}:${toMillis(i.updatedAt)}`)
      .join('|');
    const leadKey = leads
      .map((l) => `${l.id}:${l.stage}:${toMillis(l.updatedAt)}`)
      .join('|');
    const fuKey = followUps
      .map((f) => `${f.id}:${f.status}:${toMillis(f.updatedAt)}`)
      .join('|');
    return `${inquiries.length}#${leads.length}#${followUps.length}::${inqKey}::${leadKey}::${fuKey}`;
  }, [inquiries, leads, followUps]);

  const handleTokenExpired = useCallback(() => {
    clearSheetsAccessToken();
    setSheetsToken(null);
    setLiveAutoSyncEnabled(false);
    setAutoSyncStatus('error');
    setAutoSyncError(
      'Your Google Sheets session expired. Click "Sign in with Google" to reconnect live auto-sync.'
    );
  }, []);

  const connectGoogleSheets = useCallback(async () => {
    setConnectingGoogle(true);
    setAutoSyncError(null);
    try {
      const { user, accessToken } = await signInGoogleSheets();
      setSheetsToken(accessToken);
      setSheetsEmail(user.email ?? null);
      return { email: user.email ?? null, accessToken };
    } finally {
      setConnectingGoogle(false);
    }
  }, []);

  const disconnectSheets = useCallback(async () => {
    await disconnectGoogleSheets();
    setSheetsToken(null);
    setSheetsEmail(null);
    setLiveAutoSyncEnabled(false);
    setAutoSyncStatus('idle');
    setAutoSyncError(null);
    lastSyncedFingerprintRef.current = null;
  }, []);

  const enableLiveAutoSync = useCallback(() => {
    // Baseline current fingerprint so enabling watches for any incoming changes (and triggers an immediate sync if desired)
    lastSyncedFingerprintRef.current = null;
    setAutoSyncError(null);
    setLiveAutoSyncEnabled(true);
    setAutoSyncStatus('watching');
  }, []);

  const disableLiveAutoSync = useCallback(() => {
    setLiveAutoSyncEnabled(false);
    setAutoSyncStatus('idle');
    setAutoSyncError(null);
  }, []);

  // Live Real-Time Auto-Sync watcher across ALL /admin/* pages
  useEffect(() => {
    if (
      !liveAutoSyncEnabled ||
      !sheetsToken ||
      !config.spreadsheetId ||
      !actor ||
      !permissions.canManageIntegrations ||
      dataLoading
    ) {
      return;
    }

    const hasAnyTab =
      config.syncSummary ||
      config.syncInquiries ||
      config.syncLeads ||
      config.syncFollowUps;
    if (!hasAnyTab) return;

    // Skip if this exact snapshot was already synced
    if (lastSyncedFingerprintRef.current === dataFingerprint) {
      return;
    }

    const timer = window.setTimeout(async () => {
      if (isSyncingRef.current) return;
      isSyncingRef.current = true;
      setAutoSyncStatus('syncing');
      setAutoSyncError(null);

      try {
        const result = await syncExpathSpreadsheetDataOnly(
          sheetsToken,
          config.spreadsheetId,
          { inquiries, leads, followUps },
          {
            syncDashboard: config.syncSummary,
            syncInquiries: config.syncInquiries,
            syncLeads: config.syncLeads,
            syncFollowUps: config.syncFollowUps,
            includeSensitiveFields: config.includeSensitiveFields,
          }
        );

        lastSyncedFingerprintRef.current = dataFingerprint;
        setLastAutoSyncResult(result);
        setAutoSyncStatus('watching');

        await saveGoogleSheetsPrepConfig(actor, {
          spreadsheetId: result.spreadsheetId,
          spreadsheetTitle: result.spreadsheetTitle,
          status: 'connected',
          lastSyncedAt: result.syncedAtIso,
          syncInquiries: config.syncInquiries,
          syncLeads: config.syncLeads,
          syncFollowUps: config.syncFollowUps,
          syncSummary: config.syncSummary,
          includeSensitiveFields: config.includeSensitiveFields,
        });

        await recordSyncJob(actor, {
          provider: 'google_sheets',
          status: 'completed',
          summary: `Auto-synced "${result.spreadsheetTitle}" (${result.counts.inquiries} inquiries, ${result.counts.leads} leads, ${result.counts.followUps} follow-ups).`,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Auto-sync failed.';
        if (
          msg.toLowerCase().includes('expired') ||
          msg.includes('401') ||
          msg.toLowerCase().includes('invalid authentication')
        ) {
          handleTokenExpired();
        } else {
          setAutoSyncStatus('error');
          setAutoSyncError(msg);
        }
        await recordSyncJob(actor, {
          provider: 'google_sheets',
          status: 'failed',
          summary: `Auto-sync failed: ${msg}`,
        }).catch(() => {});
      } finally {
        isSyncingRef.current = false;
      }
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [
    liveAutoSyncEnabled,
    sheetsToken,
    config,
    actor,
    permissions.canManageIntegrations,
    dataLoading,
    dataFingerprint,
    inquiries,
    leads,
    followUps,
    handleTokenExpired,
  ]);

  const value = useMemo<AdminSheetsSyncContextValue>(
    () => ({
      sheetsToken,
      sheetsEmail,
      connectingGoogle,
      config,
      setConfigLocal: setConfig,
      liveAutoSyncEnabled,
      autoSyncStatus,
      autoSyncError,
      lastAutoSyncResult,
      connectGoogleSheets,
      disconnectSheets,
      handleTokenExpired,
      enableLiveAutoSync,
      disableLiveAutoSync,
    }),
    [
      sheetsToken,
      sheetsEmail,
      connectingGoogle,
      config,
      liveAutoSyncEnabled,
      autoSyncStatus,
      autoSyncError,
      lastAutoSyncResult,
      connectGoogleSheets,
      disconnectSheets,
      handleTokenExpired,
      enableLiveAutoSync,
      disableLiveAutoSync,
    ]
  );

  return (
    <AdminSheetsSyncContext.Provider value={value}>
      {children}
    </AdminSheetsSyncContext.Provider>
  );
}

export function useAdminSheetsSync(): AdminSheetsSyncContextValue {
  const ctx = useContext(AdminSheetsSyncContext);
  if (!ctx) {
    throw new Error('useAdminSheetsSync must be used within AdminSheetsSyncProvider');
  }
  return ctx;
}
