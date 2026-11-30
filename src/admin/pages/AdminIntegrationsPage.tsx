import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  LayoutGrid,
  Link2,
  Loader2,
  Lock,
  LogOut,
  PlusCircle,
  Radio,
  RefreshCw,
  Save,
  Server,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../AdminAuthContext';
import { useAdminData } from '../AdminDataContext';
import { useAdminSheetsSync } from '../AdminSheetsSyncContext';
import {
  recordSyncJob,
  saveGoogleSheetsPrepConfig,
  subscribeCollection,
  type SyncJobRecord,
} from '../../lib/crmService';
import { DEFAULT_TIMEZONE, toMillis, type IntegrationConfig } from '../../lib/crmTypes';
import { formatDateTimeInTimezone } from '../../lib/crmAnalytics';
import {
  createExpathSpreadsheet,
  designAndSyncExpathSpreadsheet,
  extractSpreadsheetId,
  fetchSpreadsheetMetadata,
  type SheetSyncResult,
  type SpreadsheetMetadata,
} from '../../lib/googleSheetsClient';

type PendingConfirmAction = 'sync' | 'create' | 'enable_auto_sync' | null;

const APPS_SCRIPT_SNIPPET = `function doPost(e) {
  var payload = JSON.parse(e.postData.contents || '{}');
  var expectedSecret = PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET') || '';
  if (expectedSecret && payload.secret !== expectedSecret) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(payload.tabName || 'Inquiries') || ss.getSheets()[0];
  if (Array.isArray(payload.row) && payload.row.length > 0) {
    sheet.appendRow(payload.row);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

function GoogleLogoSvg() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 48 48"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

const MODERN_DESIGN_FEATURES = [
  {
    title: 'Executive Dashboard Tab',
    detail:
      'Live Google Sheets formulas (=COUNTA, =COUNTIF) tracking Total Inquiries, New Backlog, Converted Clients, Pending Follow-ups, and Visa Service demand automatically.',
  },
  {
    title: 'Expath Navy & Gold Visual System',
    detail:
      'Deep Navy (#101C34) branded banners with Signature Gold (#F5C400) accents, crisp Slate headers, subtle zebra striping, and generous row spacing.',
  },
  {
    title: 'Ready-to-Filter Operations Tables',
    detail:
      'Frozen top header rows, active Google Sheets Basic Filters on every data tab, wrapped inquiry messages, and tailored column widths.',
  },
  {
    title: 'Color-Coded Status Pills & Safe Cells',
    detail:
      'Conditional formatting badges for inquiry statuses, lead stages, priorities, and follow-up statuses—plus formula-injection protection on all user-submitted fields.',
  },
];

export function AdminIntegrationsPage() {
  const { actor, crmUser, permissions } = useAdminAuth();
  const { inquiries, leads, followUps } = useAdminData();
  const {
    sheetsToken,
    sheetsEmail,
    connectingGoogle,
    config,
    setConfigLocal,
    liveAutoSyncEnabled,
    autoSyncStatus,
    autoSyncError,
    lastAutoSyncResult,
    connectGoogleSheets,
    disconnectSheets,
    handleTokenExpired,
    enableLiveAutoSync,
    disableLiveAutoSync,
  } = useAdminSheetsSync();

  const tz = crmUser?.timezone || DEFAULT_TIMEZONE;

  const [sheetInput, setSheetInput] = useState(config.spreadsheetId);
  const [verifiedMeta, setVerifiedMeta] = useState<SpreadsheetMetadata | null>(null);
  const [testingConnection, setTestingConnection] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [creatingSheet, setCreatingSheet] = useState(false);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmAction>(null);

  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastManualSyncResult, setLastManualSyncResult] = useState<SheetSyncResult | null>(
    null
  );
  const [syncJobs, setSyncJobs] = useState<SyncJobRecord[]>([]);

  // 24/7 Server Auto-Sync Status
  const [serverAutoSync, setServerAutoSync] = useState<{
    checked: boolean;
    configured: boolean;
    method: 'service_account' | 'apps_script' | 'none';
  }>({ checked: false, configured: false, method: 'none' });
  const [show247Guide, setShow247Guide] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  // Sync local URL input when Firestore config loads
  useEffect(() => {
    if (config.spreadsheetId && !sheetInput) {
      setSheetInput(config.spreadsheetId);
    }
  }, [config.spreadsheetId, sheetInput]);

  // Fetch read-only server auto-sync configuration status (no secrets returned)
  useEffect(() => {
    let active = true;
    void fetch('/api/integrations/sheets-status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (!data) {
          setServerAutoSync({ checked: true, configured: false, method: 'none' });
          return;
        }
        setServerAutoSync({
          checked: true,
          configured: Boolean(data.serverAutoSyncConfigured),
          method: data.method || 'none',
        });
      })
      .catch(() => {
        if (active) {
          setServerAutoSync({ checked: true, configured: false, method: 'none' });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  // Subscribe to recent sync job logs from Firestore
  useEffect(() => {
    const unsub = subscribeCollection<SyncJobRecord>(
      'syncJobs',
      'createdAt',
      setSyncJobs,
      () => {},
      15
    );
    return unsub;
  }, []);

  const parsedSpreadsheetId = useMemo(
    () => extractSpreadsheetId(sheetInput) || config.spreadsheetId || '',
    [sheetInput, config.spreadsheetId]
  );

  const selectedTabNames = useMemo(() => {
    const tabs: string[] = [];
    if (config.syncSummary) tabs.push('Dashboard');
    if (config.syncInquiries) tabs.push('Inquiries');
    if (config.syncLeads) tabs.push('Leads');
    if (config.syncFollowUps) tabs.push('Follow-ups');
    return tabs;
  }, [
    config.syncSummary,
    config.syncInquiries,
    config.syncLeads,
    config.syncFollowUps,
  ]);

  const spreadsheetUrl = parsedSpreadsheetId
    ? `https://docs.google.com/spreadsheets/d/${parsedSpreadsheetId}/edit`
    : null;

  const latestSyncResult = lastManualSyncResult || lastAutoSyncResult;
  const isGoogleConnected = Boolean(sheetsToken);
  const canRunSync =
    permissions.canManageIntegrations &&
    isGoogleConnected &&
    Boolean(parsedSpreadsheetId) &&
    selectedTabNames.length > 0 &&
    !syncing &&
    !creatingSheet;

  const handleAuthErrorIfExpired = (err: unknown) => {
    const message = err instanceof Error ? err.message : 'Google Sheets request failed.';
    if (
      message.toLowerCase().includes('expired') ||
      message.includes('401') ||
      message.toLowerCase().includes('invalid authentication')
    ) {
      handleTokenExpired();
    }
    setErrorMsg(message);
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setNotice(null);
    try {
      const { email } = await connectGoogleSheets();
      setNotice(
        `Connected Google Sheets as ${email || 'your Google account'}. Paste your spreadsheet link below or enable Live Auto-Sync.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Could not complete Google Sign-In. Please allow popups and try again.'
      );
    }
  };

  const handleGoogleDisconnect = async () => {
    setErrorMsg(null);
    setNotice(null);
    await disconnectSheets();
    setVerifiedMeta(null);
    setNotice('Disconnected Google Sheets session from this browser.');
  };

  const handleTestConnection = async () => {
    if (!sheetsToken) {
      setErrorMsg('Sign in with Google first to test your spreadsheet connection.');
      return;
    }
    const id = extractSpreadsheetId(sheetInput);
    if (!id) {
      setErrorMsg(
        'Paste a valid Google Sheets URL (https://docs.google.com/spreadsheets/d/...) or Spreadsheet ID.'
      );
      return;
    }

    setTestingConnection(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      const meta = await fetchSpreadsheetMetadata(sheetsToken, id);
      setVerifiedMeta(meta);
      setConfigLocal((prev) => ({
        ...prev,
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title || prev.spreadsheetTitle,
        status: prev.lastSyncedAt ? 'connected' : 'configured',
      }));
      if (actor && permissions.canManageIntegrations) {
        await saveGoogleSheetsPrepConfig(actor, {
          spreadsheetId: meta.spreadsheetId,
          spreadsheetTitle: meta.title || config.spreadsheetTitle,
          status: config.lastSyncedAt ? 'connected' : 'configured',
          lastSyncedAt: config.lastSyncedAt,
          syncInquiries: config.syncInquiries,
          syncLeads: config.syncLeads,
          syncFollowUps: config.syncFollowUps,
          syncSummary: config.syncSummary,
          includeSensitiveFields: config.includeSensitiveFields,
        });
      }
      setNotice(
        `Verified connection to "${meta.title}" (${meta.sheets.length} tab${
          meta.sheets.length === 1 ? '' : 's'
        } found). Ready to design and sync.`
      );
    } catch (err) {
      setVerifiedMeta(null);
      handleAuthErrorIfExpired(err);
    } finally {
      setTestingConnection(false);
    }
  };

  const handleSavePreferences = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor || !permissions.canManageIntegrations) return;
    setSavingPrefs(true);
    setErrorMsg(null);
    setNotice(null);

    const resolvedId = extractSpreadsheetId(sheetInput) || '';
    if (sheetInput.trim() && !resolvedId) {
      setSavingPrefs(false);
      setErrorMsg('That does not look like a valid Google Sheets URL or Spreadsheet ID.');
      return;
    }

    try {
      const nextStatus: IntegrationConfig['status'] = resolvedId
        ? config.lastSyncedAt
          ? 'connected'
          : 'configured'
        : 'not_connected';

      await saveGoogleSheetsPrepConfig(actor, {
        spreadsheetId: resolvedId,
        spreadsheetTitle: config.spreadsheetTitle.trim() || 'Expath Website Inquiries',
        status: nextStatus,
        lastSyncedAt: config.lastSyncedAt,
        syncInquiries: config.syncInquiries,
        syncLeads: config.syncLeads,
        syncFollowUps: config.syncFollowUps,
        syncSummary: config.syncSummary,
        includeSensitiveFields: config.includeSensitiveFields,
      });

      setConfigLocal((prev) => ({
        ...prev,
        spreadsheetId: resolvedId,
        status: nextStatus,
      }));
      setNotice('Google Sheets sync preferences saved.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save integration preferences.'
      );
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleConfirmCreateSheet = async () => {
    if (!sheetsToken || !actor || !permissions.canManageIntegrations) return;
    setCreatingSheet(true);
    setErrorMsg(null);
    setNotice(null);
    try {
      const title = config.spreadsheetTitle.trim() || 'Expath Website Inquiries';
      const meta = await createExpathSpreadsheet(sheetsToken, title);
      setVerifiedMeta(meta);
      setSheetInput(meta.spreadsheetId);
      setConfigLocal((prev) => ({
        ...prev,
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        status: 'configured',
      }));
      await saveGoogleSheetsPrepConfig(actor, {
        spreadsheetId: meta.spreadsheetId,
        spreadsheetTitle: meta.title,
        status: 'configured',
        lastSyncedAt: config.lastSyncedAt,
        syncInquiries: config.syncInquiries,
        syncLeads: config.syncLeads,
        syncFollowUps: config.syncFollowUps,
        syncSummary: config.syncSummary,
        includeSensitiveFields: config.includeSensitiveFields,
      });
      setPendingConfirm(null);
      setNotice(
        `Created new Google Spreadsheet "${meta.title}". Click "Design & Sync Spreadsheet" to populate and style all tabs.`
      );
    } catch (err) {
      setPendingConfirm(null);
      handleAuthErrorIfExpired(err);
    } finally {
      setCreatingSheet(false);
    }
  };

  const handleConfirmDesignAndSync = async () => {
    if (!sheetsToken || !actor || !permissions.canManageIntegrations) return;
    const targetId = extractSpreadsheetId(sheetInput) || config.spreadsheetId;
    if (!targetId) {
      setPendingConfirm(null);
      setErrorMsg('Please paste a valid Google Sheet URL or create a new spreadsheet first.');
      return;
    }

    setSyncing(true);
    setErrorMsg(null);
    setNotice(null);

    try {
      const result = await designAndSyncExpathSpreadsheet(
        sheetsToken,
        targetId,
        { inquiries, leads, followUps },
        {
          syncDashboard: config.syncSummary,
          syncInquiries: config.syncInquiries,
          syncLeads: config.syncLeads,
          syncFollowUps: config.syncFollowUps,
          includeSensitiveFields: config.includeSensitiveFields,
        }
      );

      setLastManualSyncResult(result);
      setSheetInput(result.spreadsheetId);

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
        summary: `Synced & designed "${result.spreadsheetTitle}" (${result.tabsUpdated.join(', ')}): ${result.counts.inquiries} inquiries, ${result.counts.leads} leads, ${result.counts.followUps} follow-ups.`,
      });

      setPendingConfirm(null);
      setNotice(
        `Successfully designed and synced "${result.spreadsheetTitle}" (${result.counts.inquiries} inquiries, ${result.counts.leads} leads, ${result.counts.followUps} follow-ups).`
      );
    } catch (err) {
      setPendingConfirm(null);
      handleAuthErrorIfExpired(err);
      const errText =
        err instanceof Error ? err.message : 'Google Sheets sync failed.';
      await recordSyncJob(actor, {
        provider: 'google_sheets',
        status: 'failed',
        summary: `Google Sheets sync failed: ${errText}`,
      }).catch(() => {});
    } finally {
      setSyncing(false);
    }
  };

  const handleConfirmEnableAutoSync = async () => {
    const resolvedId = extractSpreadsheetId(sheetInput) || config.spreadsheetId;
    if (actor && permissions.canManageIntegrations && resolvedId && resolvedId !== config.spreadsheetId) {
      await saveGoogleSheetsPrepConfig(actor, {
        spreadsheetId: resolvedId,
        spreadsheetTitle: config.spreadsheetTitle.trim() || 'Expath Website Inquiries',
        status: config.lastSyncedAt ? 'connected' : 'configured',
        lastSyncedAt: config.lastSyncedAt,
        syncInquiries: config.syncInquiries,
        syncLeads: config.syncLeads,
        syncFollowUps: config.syncFollowUps,
        syncSummary: config.syncSummary,
        includeSensitiveFields: config.includeSensitiveFields,
      }).catch(() => {});
    }
    enableLiveAutoSync();
    setPendingConfirm(null);
    setNotice(
      'Live Auto-Sync is now ON. Every new inquiry will sync to your Google Sheet automatically while the Admin Portal is open.'
    );
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_SNIPPET);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const combinedError = errorMsg || autoSyncError;

  const statusBadge = serverAutoSync.configured
    ? {
        label: '24/7 Auto-Sync Active',
        cls: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
      }
    : liveAutoSyncEnabled
      ? {
          label: 'Live Auto-Sync Active',
          cls: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
        }
      : isGoogleConnected
        ? {
            label: config.lastSyncedAt ? 'Connected & Synced' : 'Google Connected',
            cls: 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
          }
        : parsedSpreadsheetId
          ? {
              label: 'Sheet Linked · Sign in to Sync',
              cls: 'border-blue-300 bg-blue-50 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800',
            }
          : {
              label: 'Not Connected',
              cls: 'border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800',
            };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Main Google Sheets Integration & Modern Designer Card */}
      <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <FileSpreadsheet size={20} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-base font-semibold text-[#101C34] dark:text-white">
                  Google Sheets Auto-Sync &amp; Modern Designer
                </h2>
                <span
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded border ${statusBadge.cls}`}
                >
                  {statusBadge.label}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Automatically mirror new website consultation inquiries into your Google Sheet
                and apply the Expath Navy &amp; Gold dashboard design.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {spreadsheetUrl ? (
              <a
                href={spreadsheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-[#101C34] dark:text-slate-200"
              >
                <ExternalLink size={13} />
                <span>Open in Google Sheets</span>
              </a>
            ) : null}

            <button
              type="button"
              disabled={!canRunSync}
              onClick={() => {
                setErrorMsg(null);
                setPendingConfirm('sync');
              }}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:hover:bg-[#e3b500] text-white dark:text-[#101C34] text-xs font-semibold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              {syncing ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Sparkles size={14} />
              )}
              <span>Design &amp; Sync Spreadsheet</span>
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {combinedError ? (
            <div
              role="alert"
              className="p-3.5 rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-900 text-red-800 dark:text-red-200 text-xs flex items-start gap-2.5"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">{combinedError}</div>
              {errorMsg ? (
                <button
                  type="button"
                  onClick={() => setErrorMsg(null)}
                  aria-label="Dismiss error"
                  className="opacity-70 hover:opacity-100 cursor-pointer"
                >
                  <X size={14} />
                </button>
              ) : null}
            </div>
          ) : null}

          {notice ? (
            <div
              role="status"
              className="p-3.5 rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-start gap-2">
                <CheckCircle2 size={15} className="shrink-0 mt-0.5" />
                <span className="leading-relaxed">{notice}</span>
              </div>
              {latestSyncResult?.spreadsheetUrl ? (
                <a
                  href={latestSyncResult.spreadsheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 shrink-0"
                >
                  <span>Open Designed Spreadsheet</span>
                  <ExternalLink size={12} />
                </a>
              ) : null}
            </div>
          ) : null}

          {/* Automatic Sync Controls (Both Live Portal Auto-Sync & 24/7 Server Auto-Sync) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Live Portal Auto-Sync */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Radio
                      size={15}
                      className={
                        liveAutoSyncEnabled
                          ? 'text-emerald-600 dark:text-emerald-400 animate-pulse'
                          : 'text-slate-400'
                      }
                    />
                    <h3 className="text-xs font-semibold text-[#101C34] dark:text-white">
                      Live Auto-Sync (While Portal is Open)
                    </h3>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide ${
                      liveAutoSyncEnabled
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : 'bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {autoSyncStatus === 'syncing'
                      ? 'Syncing...'
                      : liveAutoSyncEnabled
                        ? 'Active'
                        : 'Off'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Instantly updates your Google Sheet whenever a new inquiry, lead, or follow-up
                  arrives while you have the Admin Portal open (works immediately with your
                  Google Sign-In—zero extra setup).
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {!isGoogleConnected
                    ? 'Sign in with Google below first'
                    : !parsedSpreadsheetId
                      ? 'Link your spreadsheet below first'
                      : liveAutoSyncEnabled
                        ? 'Watching Firestore in real time'
                        : 'Ready to enable'}
                </span>
                {liveAutoSyncEnabled ? (
                  <button
                    type="button"
                    onClick={() => {
                      disableLiveAutoSync();
                      setNotice('Live Auto-Sync paused.');
                    }}
                    className="h-8 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Pause Auto-Sync
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canRunSync}
                    onClick={() => {
                      setErrorMsg(null);
                      setPendingConfirm('enable_auto_sync');
                    }}
                    className="h-8 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    Enable Live Auto-Sync
                  </button>
                )}
              </div>
            </div>

            {/* 24/7 Server Auto-Sync */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Server
                      size={15}
                      className={
                        serverAutoSync.configured
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-[#101C34] dark:text-[#F5C400]'
                      }
                    />
                    <h3 className="text-xs font-semibold text-[#101C34] dark:text-white">
                      24/7 Server Auto-Sync (Even When Closed)
                    </h3>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide ${
                      serverAutoSync.configured
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {!serverAutoSync.checked
                      ? 'Checking...'
                      : serverAutoSync.configured
                        ? serverAutoSync.method === 'service_account'
                          ? 'Active (Service Account)'
                          : 'Active (Apps Script)'
                        : 'Setup Required'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Automatically appends every public consultation form submission straight to
                  the <strong>Inquiries</strong> tab 24/7—even when your browser is closed—and
                  updates Dashboard KPIs live.
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {serverAutoSync.configured
                    ? 'Server credentials verified on backend'
                    : 'Add 1 webhook URL or Service Account in Vercel'}
                </span>
                <button
                  type="button"
                  onClick={() => setShow247Guide((v) => !v)}
                  className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-[#101C34] dark:text-slate-200 cursor-pointer"
                >
                  <span>{show247Guide ? 'Hide Setup Guide' : '24/7 Setup Guide'}</span>
                  {show247Guide ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>
              </div>
            </div>
          </div>

          {/* Collapsible 24/7 Unattended Setup Guide */}
          {show247Guide ? (
            <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 space-y-4 text-xs text-slate-600 dark:text-slate-300">
              <div className="space-y-1">
                <h4 className="font-semibold text-[#101C34] dark:text-white">
                  Option A (Fastest · 2 Minutes): Google Apps Script Web App
                </h4>
                <p className="leading-relaxed">
                  1. Open your <strong>Expath Website Inquiries</strong> spreadsheet → click{' '}
                  <strong>Extensions → Apps Script</strong>, replace the code with the snippet
                  below, and click <strong>Deploy → New deployment → Web app</strong> (Execute
                  as: <em>Me</em>, Who has access: <em>Anyone</em>).
                </p>
                <p className="leading-relaxed">
                  2. Copy the Web App URL (starts with{' '}
                  <code className="font-mono">https://script.google.com/macros/s/…/exec</code>)
                  and add it as{' '}
                  <code className="font-mono font-semibold">GOOGLE_SHEETS_WEBHOOK_URL</code> in
                  your Vercel project Environment Variables (and redeploy).
                </p>
              </div>

              <div className="relative">
                <pre className="p-3.5 rounded-lg bg-[#0D1628] text-slate-200 text-[11px] font-mono overflow-x-auto leading-relaxed">
                  {APPS_SCRIPT_SNIPPET}
                </pre>
                <button
                  type="button"
                  onClick={handleCopyScript}
                  className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white text-[11px] font-medium cursor-pointer"
                >
                  {copiedScript ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copiedScript ? 'Copied' : 'Copy Script'}</span>
                </button>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1">
                <h4 className="font-semibold text-[#101C34] dark:text-white">
                  Option B (Enterprise): Google Cloud Service Account
                </h4>
                <p className="leading-relaxed">
                  Share your spreadsheet as <strong>Editor</strong> with a Google Cloud Service
                  Account email, then set{' '}
                  <code className="font-mono">GOOGLE_SHEETS_SPREADSHEET_ID</code>,{' '}
                  <code className="font-mono">GOOGLE_SERVICE_ACCOUNT_EMAIL</code>, and{' '}
                  <code className="font-mono">GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY</code> in your
                  server / Vercel Environment Variables.
                </p>
              </div>
            </div>
          ) : null}

          {/* Step 1: Google Account Connection */}
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#101C34] dark:bg-[#F5C400] text-white dark:text-[#101C34] text-[11px] font-bold">
                  1
                </span>
                <h3 className="text-xs font-semibold text-[#101C34] dark:text-white">
                  Authorize Google Sheets Access
                </h3>
              </div>
              {isGoogleConnected ? (
                <p className="text-xs text-slate-600 dark:text-slate-300 pl-7">
                  Signed in as{' '}
                  <span className="font-semibold text-[#101C34] dark:text-white">
                    {sheetsEmail || 'Google Account'}
                  </span>
                  . Access token is kept strictly in memory for this session.
                </p>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 pl-7">
                  Sign in with the Google account that owns your{' '}
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    Expath Website Inquiries
                  </span>{' '}
                  spreadsheet.
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 pl-7 sm:pl-0 shrink-0">
              {isGoogleConnected ? (
                <button
                  type="button"
                  onClick={handleGoogleDisconnect}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  <LogOut size={13} />
                  <span>Disconnect</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!permissions.canManageIntegrations || connectingGoogle}
                  onClick={handleGoogleSignIn}
                  className="inline-flex items-center gap-2.5 h-10 px-4 rounded-full bg-white hover:bg-[#F8FAFF] text-[#1F1F1F] border border-[#747775] shadow-xs text-[13px] font-medium transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {connectingGoogle ? (
                    <Loader2 size={16} className="animate-spin text-slate-600" />
                  ) : (
                    <GoogleLogoSvg />
                  )}
                  <span>Sign in with Google</span>
                </button>
              )}
            </div>
          </div>

          {/* Step 2: Target Spreadsheet Link & Preferences Form */}
          <form onSubmit={handleSavePreferences} className="space-y-5">
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#101C34] dark:bg-[#F5C400] text-white dark:text-[#101C34] text-[11px] font-bold">
                    2
                  </span>
                  <h3 className="text-xs font-semibold text-[#101C34] dark:text-white">
                    Link Your Google Sheet (or Create a New One)
                  </h3>
                </div>
                {config.lastSyncedAt ? (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 pl-7 sm:pl-0">
                    <Clock size={12} />
                    <span>
                      Last synced: {formatDateTimeInTimezone(config.lastSyncedAt, tz)}
                    </span>
                  </span>
                ) : null}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                <div className="lg:col-span-2">
                  <label
                    htmlFor="sheets-url-input"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Google Sheet URL or Spreadsheet ID
                  </label>
                  <div className="relative">
                    <Link2
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      id="sheets-url-input"
                      type="text"
                      disabled={!permissions.canManageIntegrations}
                      value={sheetInput}
                      onChange={(e) => {
                        setSheetInput(e.target.value);
                        setVerifiedMeta(null);
                      }}
                      placeholder="https://docs.google.com/spreadsheets/d/1AbC.../edit"
                      className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-[#101C34] focus:outline-none disabled:opacity-60"
                    />
                  </div>
                  {parsedSpreadsheetId ? (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono truncate">
                      ID: {parsedSpreadsheetId}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                      Open your “Expath Website Inquiries” Google Sheet, copy the full URL from
                      your browser address bar, and paste it here.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="sheets-title-input"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Spreadsheet Display Name
                  </label>
                  <input
                    id="sheets-title-input"
                    type="text"
                    disabled={!permissions.canManageIntegrations}
                    value={config.spreadsheetTitle}
                    onChange={(e) =>
                      setConfigLocal((c) => ({ ...c, spreadsheetTitle: e.target.value }))
                    }
                    className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 focus:border-[#101C34] focus:outline-none disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={
                    !isGoogleConnected ||
                    !extractSpreadsheetId(sheetInput) ||
                    testingConnection
                  }
                  onClick={handleTestConnection}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-[#101C34] dark:text-slate-200 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  {testingConnection ? (
                    <Loader2 size={13} className="animate-spin" />
                  ) : (
                    <RefreshCw size={13} />
                  )}
                  <span>Test Connection</span>
                </button>

                <button
                  type="button"
                  disabled={
                    !permissions.canManageIntegrations ||
                    !isGoogleConnected ||
                    creatingSheet ||
                    syncing
                  }
                  onClick={() => {
                    setErrorMsg(null);
                    setPendingConfirm('create');
                  }}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium text-[#101C34] dark:text-slate-200 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  <PlusCircle size={13} />
                  <span>Create New Sheet</span>
                </button>

                {verifiedMeta ? (
                  <span className="text-[11px] text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1 ml-1">
                    <ShieldCheck size={13} />
                    <span>
                      Verified: <strong>{verifiedMeta.title}</strong> (Tabs:{' '}
                      {verifiedMeta.sheets.map((s) => s.title).join(', ')})
                    </span>
                  </span>
                ) : null}
              </div>
            </div>

            {/* Step 3: Tabs & Privacy Controls */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#101C34] dark:bg-[#F5C400] text-white dark:text-[#101C34] text-[11px] font-bold">
                  3
                </span>
                <h3 className="text-xs font-semibold text-[#101C34] dark:text-white">
                  Choose Workbook Tabs &amp; Data Options
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(
                  [
                    [
                      'syncSummary',
                      'Dashboard tab (Live KPIs & Service Summary)',
                      'Live formulas',
                    ],
                    [
                      'syncInquiries',
                      'Inquiries tab (Website form entries)',
                      `${inquiries.length} rows`,
                    ],
                    [
                      'syncLeads',
                      'Leads tab (CRM pipeline)',
                      `${leads.length} rows`,
                    ],
                    [
                      'syncFollowUps',
                      'Follow-ups tab (Callbacks & reminders)',
                      `${followUps.length} rows`,
                    ],
                  ] as const
                ).map(([field, label, badge]) => (
                  <label
                    key={field}
                    className="flex items-center justify-between gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-900/40"
                  >
                    <span className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        disabled={!permissions.canManageIntegrations}
                        checked={config[field]}
                        onChange={(e) =>
                          setConfigLocal((c) => ({ ...c, [field]: e.target.checked }))
                        }
                      />
                      <span className="font-medium text-[#101C34] dark:text-slate-100">
                        {label}
                      </span>
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                      {badge}
                    </span>
                  </label>
                ))}
              </div>

              <label className="flex items-start gap-2.5 p-3.5 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  disabled={!permissions.canManageIntegrations}
                  checked={config.includeSensitiveFields}
                  onChange={(e) =>
                    setConfigLocal((c) => ({
                      ...c,
                      includeSensitiveFields: e.target.checked,
                    }))
                  }
                  className="mt-0.5"
                />
                <div>
                  <p className="font-semibold text-[#101C34] dark:text-white inline-flex items-center gap-1">
                    <Lock size={12} />
                    <span>Include client email &amp; phone numbers in Google Sheet</span>
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                    Keep checked to send full contact details to your private spreadsheet.
                    Uncheck to replace email and phone with “[Redacted]” for shared reporting
                    sheets.
                  </p>
                </div>
              </label>

              {permissions.canManageIntegrations ? (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    All website submissions save to Firestore automatically. Use Auto-Sync above
                    or run Design &amp; Sync anytime.
                  </p>
                  <button
                    type="submit"
                    disabled={savingPrefs}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[#101C34] dark:text-white text-xs font-semibold cursor-pointer"
                  >
                    {savingPrefs ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Save size={13} />
                    )}
                    <span>Save Preferences</span>
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Only Super Administrators can configure and run Google Sheets sync.
                </p>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* Modern Workbook Design Preview */}
      <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <LayoutGrid size={16} className="text-[#101C34] dark:text-[#F5C400]" />
            <h3 className="text-sm font-semibold text-[#101C34] dark:text-white">
              Modern Expath Spreadsheet Design System
            </h3>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-block w-3 h-3 rounded-xs bg-[#101C34] border border-slate-300" />
            <span>Navy</span>
            <span className="inline-block w-3 h-3 rounded-xs bg-[#F5C400] border border-slate-300 ml-1.5" />
            <span>Gold</span>
            <span className="inline-block w-3 h-3 rounded-xs bg-[#F6F5F0] border border-slate-300 ml-1.5" />
            <span>Warm Off-White</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MODERN_DESIGN_FEATURES.map((item) => (
            <div
              key={item.title}
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-1.5"
            >
              <p className="text-xs font-semibold text-[#101C34] dark:text-white">
                {item.title}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Sync History */}
      <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[#101C34] dark:text-white">
            Recent Sync History
          </h3>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Last {syncJobs.length} run{syncJobs.length === 1 ? '' : 's'}
          </span>
        </div>

        {syncJobs.length === 0 ? (
          <div className="p-6 text-xs text-slate-500 dark:text-slate-400">
            No Google Sheets sync runs recorded yet. Sign in with Google above and click{' '}
            <strong>Design &amp; Sync Spreadsheet</strong> to run your first sync.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {syncJobs.map((job) => (
              <div
                key={job.id}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide ${
                        job.status === 'completed'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : job.status === 'failed'
                            ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {job.status}
                    </span>
                    <span className="text-[#101C34] dark:text-slate-100 font-medium">
                      {job.summary}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Triggered by {job.triggeredByEmail}
                  </p>
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                  {formatDateTimeInTimezone(toMillis(job.createdAt) || null, tz)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Mandatory Confirmation Modal before any Google Sheets Mutation */}
      {pendingConfirm ? (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sheets-confirm-title"
        >
          <div className="w-full max-w-lg bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3
                id="sheets-confirm-title"
                className="text-sm font-semibold text-[#101C34] dark:text-white"
              >
                {pendingConfirm === 'create'
                  ? 'Confirm New Google Spreadsheet Creation'
                  : pendingConfirm === 'enable_auto_sync'
                    ? 'Confirm Live Auto-Sync to Google Sheets'
                    : 'Confirm Google Sheets Design & Sync'}
              </h3>
              <button
                type="button"
                disabled={syncing || creatingSheet}
                onClick={() => setPendingConfirm(null)}
                aria-label="Close confirmation dialog"
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {pendingConfirm === 'create' ? (
              <div className="p-6 space-y-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                  This will create a new Google Spreadsheet in your Google Drive account (
                  <strong className="text-[#101C34] dark:text-white">
                    {sheetsEmail || 'connected Google account'}
                  </strong>
                  ):
                </p>
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div>
                    <span className="text-slate-500">Title:</span>{' '}
                    <strong className="text-[#101C34] dark:text-white">
                      {config.spreadsheetTitle.trim() || 'Expath Website Inquiries'}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Initial Tabs:</span>{' '}
                    <strong className="text-[#101C34] dark:text-white">
                      Dashboard, Inquiries, Leads, Follow-ups
                    </strong>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    disabled={creatingSheet}
                    onClick={() => setPendingConfirm(null)}
                    className="h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={creatingSheet}
                    onClick={handleConfirmCreateSheet}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
                  >
                    {creatingSheet ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <PlusCircle size={13} />
                    )}
                    <span>Confirm &amp; Create Sheet</span>
                  </button>
                </div>
              </div>
            ) : pendingConfirm === 'enable_auto_sync' ? (
              <div className="p-6 space-y-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                  While Live Auto-Sync is enabled and this Admin Portal tab remains open, any
                  new website inquiry or CRM update in Firestore will automatically update your
                  Google Sheet within seconds.
                </p>
                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div>
                    <span className="text-slate-500">Target Spreadsheet:</span>{' '}
                    <strong className="text-[#101C34] dark:text-white">
                      {verifiedMeta?.title || config.spreadsheetTitle}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Auto-synced tabs:</span>{' '}
                    <strong className="text-[#101C34] dark:text-white">
                      {selectedTabNames.join(', ')}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Client Email &amp; Phone:</span>{' '}
                    <strong className="text-[#101C34] dark:text-white">
                      {config.includeSensitiveFields ? 'Included' : 'Redacted ([Redacted])'}
                    </strong>
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPendingConfirm(null)}
                    className="h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmEnableAutoSync}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    <Radio size={13} />
                    <span>Confirm &amp; Enable Auto-Sync</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-4 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                  Please confirm before updating your Google Spreadsheet. Managed tabs will be
                  formatted with the modern Expath Navy &amp; Gold layout and refreshed with
                  the latest entries from Firestore.
                </p>

                <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                  <div>
                    <span className="text-slate-500">Target Spreadsheet:</span>{' '}
                    <strong className="text-[#101C34] dark:text-white">
                      {verifiedMeta?.title || config.spreadsheetTitle}
                    </strong>
                  </div>
                  <div className="font-mono text-[11px] text-slate-500 truncate">
                    ID: {parsedSpreadsheetId}
                  </div>
                  <div>
                    <span className="text-slate-500">Tabs to format &amp; update:</span>{' '}
                    <strong className="text-[#101C34] dark:text-white">
                      {selectedTabNames.join(', ')}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Records included:</span>{' '}
                    <strong className="text-[#101C34] dark:text-white">
                      {inquiries.length} inquiries · {leads.length} leads · {followUps.length}{' '}
                      follow-ups
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Client Email &amp; Phone:</span>{' '}
                    <strong className="text-[#101C34] dark:text-white">
                      {config.includeSensitiveFields
                        ? 'Included (full contact details)'
                        : 'Redacted ([Redacted])'}
                    </strong>
                  </div>
                </div>

                <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-lg p-3">
                  Note: Existing content inside the managed tabs ({selectedTabNames.join(', ')})
                  will be replaced with the current CRM snapshot. Any other custom tabs in your
                  spreadsheet will remain untouched.
                </p>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    disabled={syncing}
                    onClick={() => setPendingConfirm(null)}
                    className="h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={syncing}
                    onClick={handleConfirmDesignAndSync}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
                  >
                    {syncing ? (
                      <Loader2 size={13} className="animate-spin" />
                    ) : (
                      <Sparkles size={13} />
                    )}
                    <span>{syncing ? 'Designing & Syncing...' : 'Confirm & Sync'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
