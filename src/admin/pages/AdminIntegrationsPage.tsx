import { useEffect, useState, type FormEvent } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  Database,
  FileSpreadsheet,
  Info,
  Loader2,
  Lock,
  Save,
} from 'lucide-react';
import { db } from '../../lib/firebase';
import { useAdminAuth } from '../AdminAuthContext';
import { GOOGLE_SHEETS_PLANNED_TABS } from '../../lib/googleSheetsPrep';
import { saveGoogleSheetsPrepConfig } from '../../lib/crmService';
import type { IntegrationConfig } from '../../lib/crmTypes';

export function AdminIntegrationsPage() {
  const { actor, permissions } = useAdminAuth();
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [config, setConfig] = useState({
    spreadsheetTitle: 'Expath Philippines — CRM Operations Sync',
    syncInquiries: true,
    syncLeads: true,
    syncFollowUps: true,
    syncSummary: true,
    includeSensitiveFields: false,
  });

  useEffect(() => {
    void getDoc(doc(db, 'integrations', 'google_sheets'))
      .then((snap) => {
        if (snap.exists()) {
          const data = snap.data() as IntegrationConfig;
          setConfig({
            spreadsheetTitle: data.spreadsheetTitle,
            syncInquiries: data.syncInquiries,
            syncLeads: data.syncLeads,
            syncFollowUps: data.syncFollowUps,
            syncSummary: data.syncSummary,
            includeSensitiveFields: data.includeSensitiveFields,
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor || !permissions.canManageIntegrations) return;
    setSaving(true);
    setSavedNotice(false);
    try {
      await saveGoogleSheetsPrepConfig(actor, config);
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Google Sheets Preparation Card */}
      <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
              <FileSpreadsheet size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-semibold text-[#101C34] dark:text-white">
                  Google Sheets Reporting Sync
                </h2>
                <span className="px-2 py-0.5 text-[11px] font-semibold rounded border border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800">
                  Not Connected
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Prepared one-way upsert architecture (Firestore → Google Sheets). Firestore
                remains the primary system of record.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled
              title="Add server-side Google Sheets credentials to enable connection testing"
              className="h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-400 cursor-not-allowed"
            >
              Test Connection
            </button>
            <button
              type="button"
              disabled
              title="Add server-side Google Sheets credentials to run sync"
              className="h-9 px-3.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-semibold text-slate-500 cursor-not-allowed"
            >
              Run Manual Sync
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300">
            <Info size={16} className="shrink-0 mt-0.5 text-[#101C34] dark:text-[#F5C400]" />
            <div className="space-y-1 leading-relaxed">
              <p className="font-semibold text-[#101C34] dark:text-white">
                How to activate Google Sheets sync when ready
              </p>
              <p>
                1. Create a Google Cloud Service Account with Google Sheets API access and share
                your target Expath reporting spreadsheet with the service account email.
              </p>
              <p>
                2. Configure server-side environment variables (<code className="font-mono">GOOGLE_SHEETS_SPREADSHEET_ID</code>,{' '}
                <code className="font-mono">GOOGLE_SERVICE_ACCOUNT_EMAIL</code>,{' '}
                <code className="font-mono">GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY</code>) in Vercel
                or your backend host. Never place private keys in frontend code.
              </p>
              <p>
                3. Until credentials are added, you can export formula-safe CSV files anytime from
                Inquiries, Leads, and Follow-ups.
              </p>
            </div>
          </div>

          {savedNotice ? (
            <div
              role="status"
              className="p-3 rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2"
            >
              <CheckCircle2 size={14} />
              <span>Sync preparation preferences saved.</span>
            </div>
          ) : null}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1">
                Planned Spreadsheet Name
              </label>
              <input
                disabled={!permissions.canManageIntegrations}
                value={config.spreadsheetTitle}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, spreadsheetTitle: e.target.value }))
                }
                className="w-full max-w-md h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-60"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {(
                [
                  ['syncInquiries', 'Sync Inquiries tab (upsert by inquiry_id)'],
                  ['syncLeads', 'Sync Leads tab (upsert by lead_id)'],
                  ['syncFollowUps', 'Sync Follow-ups tab (upsert by follow_up_id)'],
                  ['syncSummary', 'Sync Summary metrics tab'],
                ] as const
              ).map(([field, label]) => (
                <label
                  key={field}
                  className="flex items-center gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800 text-xs cursor-pointer"
                >
                  <input
                    type="checkbox"
                    disabled={!permissions.canManageIntegrations}
                    checked={config[field]}
                    onChange={(e) =>
                      setConfig((c) => ({ ...c, [field]: e.target.checked }))
                    }
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <label className="flex items-start gap-2.5 p-3.5 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/40 dark:bg-amber-950/20 text-xs cursor-pointer">
              <input
                type="checkbox"
                disabled={!permissions.canManageIntegrations}
                checked={config.includeSensitiveFields}
                onChange={(e) =>
                  setConfig((c) => ({ ...c, includeSensitiveFields: e.target.checked }))
                }
                className="mt-0.5"
              />
              <div>
                <p className="font-semibold text-[#101C34] dark:text-white inline-flex items-center gap-1">
                  <Lock size={12} />
                  <span>Include direct contact PII (email & phone) in future Sheets sync</span>
                </p>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  When unchecked, future Google Sheets rows automatically replace email and phone
                  with “[Redacted]” for least-privilege spreadsheet reporting.
                </p>
              </div>
            </label>

            {permissions.canManageIntegrations ? (
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
                >
                  {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                  <span>Save Sync Preferences</span>
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Only Super Administrators can modify integration preferences.
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Planned 4-Tab Schema */}
      <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Database size={16} className="text-[#101C34] dark:text-[#F5C400]" />
          <h3 className="text-sm font-semibold text-[#101C34] dark:text-white">
            Prepared 4-Tab Spreadsheet Schema
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GOOGLE_SHEETS_PLANNED_TABS.map((tab) => (
            <div
              key={tab.tabName}
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#101C34] dark:text-white">
                  Tab: {tab.tabName}
                </p>
                <span className="text-[11px] font-mono text-slate-400">
                  Key: {tab.upsertKey}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{tab.description}</p>
              <div className="flex flex-wrap gap-1 pt-1">
                {tab.columns.map((col) => (
                  <span
                    key={col}
                    className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-600 dark:text-slate-300"
                  >
                    {col}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
