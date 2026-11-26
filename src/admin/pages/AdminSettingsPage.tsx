import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, KeyRound, Loader2, Save } from 'lucide-react';
import { useAdminAuth } from '../AdminAuthContext';
import { useAdminData } from '../AdminDataContext';
import { saveSystemSettings, updateOwnCrmProfile } from '../../lib/crmService';
import type { LeadPriority } from '../../lib/crmTypes';

const TIMEZONES = [
  'Asia/Manila',
  'UTC',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Australia/Sydney',
  'Asia/Singapore',
];

export function AdminSettingsPage() {
  const { crmUser, actor, permissions, theme, setTheme, sendResetEmail, refreshProfile } =
    useAdminAuth();
  const { settings, refreshSettings } = useAdminData();

  const [name, setName] = useState(crmUser?.name || '');
  const [timezone, setTimezone] = useState(crmUser?.timezone || 'Asia/Manila');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const [sysForm, setSysForm] = useState({
    defaultLeadPriority: settings.defaultLeadPriority,
    defaultFollowUpDays: settings.defaultFollowUpDays,
    defaultTimezone: settings.defaultTimezone,
    leadSourcesText: settings.leadSources.join('\n'),
    inquiryRetentionDays: settings.inquiryRetentionDays,
    archiveRetentionDays: settings.archiveRetentionDays,
  });
  const [savingSys, setSavingSys] = useState(false);
  const [sysSaved, setSysSaved] = useState(false);

  useEffect(() => {
    setSysForm({
      defaultLeadPriority: settings.defaultLeadPriority,
      defaultFollowUpDays: settings.defaultFollowUpDays,
      defaultTimezone: settings.defaultTimezone,
      leadSourcesText: settings.leadSources.join('\n'),
      inquiryRetentionDays: settings.inquiryRetentionDays,
      archiveRetentionDays: settings.archiveRetentionDays,
    });
  }, [settings]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!crmUser) return;
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      await updateOwnCrmProfile(crmUser, { name, timezone, themePreference: theme });
      await refreshProfile();
      setProfileSaved(true);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSendPasswordReset = async () => {
    if (!crmUser?.email) return;
    setResetSent(false);
    try {
      await sendResetEmail(crmUser.email);
      setResetSent(true);
    } catch {
      // Handled gracefully
    }
  };

  const handleSaveSystem = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor || !permissions.canManageSettings) return;
    setSavingSys(true);
    setSysSaved(false);
    try {
      const leadSources = sysForm.leadSourcesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      await saveSystemSettings(actor, {
        defaultLeadPriority: sysForm.defaultLeadPriority,
        defaultFollowUpDays: Number(sysForm.defaultFollowUpDays),
        defaultTimezone: sysForm.defaultTimezone,
        leadSources: leadSources.length > 0 ? leadSources : settings.leadSources,
        inquiryRetentionDays: Number(sysForm.inquiryRetentionDays),
        archiveRetentionDays: Number(sysForm.archiveRetentionDays),
      });
      await refreshSettings();
      setSysSaved(true);
    } finally {
      setSavingSys(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Profile & Preferences */}
      <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-[#101C34] dark:text-white">
            Profile & Display Preferences
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Personalize your display name, timezone, and workspace appearance.
          </p>
        </div>

        {profileSaved ? (
          <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 size={14} />
            <span>Profile preferences updated.</span>
          </div>
        ) : null}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Display Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Account Email</label>
              <input
                disabled
                value={crmUser?.email || ''}
                className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/60 text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Display Timezone</label>
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
              >
                {TIMEZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Appearance</label>
              <div className="flex gap-2">
                {(['light', 'dark'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTheme(mode)}
                    className={`flex-1 h-9 rounded-lg text-xs font-medium capitalize border cursor-pointer ${
                      theme === mode
                        ? 'bg-[#101C34] text-white border-[#101C34] dark:bg-[#F5C400] dark:text-[#101C34] dark:border-[#F5C400]'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {mode} Mode
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => void handleSendPasswordReset()}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#101C34] dark:hover:text-white cursor-pointer"
            >
              <KeyRound size={14} />
              <span>
                {resetSent
                  ? 'Password reset email sent (if email/password is enabled)'
                  : 'Send Password Reset Email'}
              </span>
            </button>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
            >
              {savingProfile ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      </section>

      {/* System Settings (Super Admin Only) */}
      <section className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-[#101C34] dark:text-white">
            Workspace Defaults & Data Retention
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {permissions.canManageSettings
              ? 'Configure CRM pipeline defaults, custom lead sources, and archiving retention targets.'
              : 'View-only. Only Super Administrators can modify workspace-wide CRM settings.'}
          </p>
        </div>

        {sysSaved ? (
          <div className="p-3 rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2">
            <CheckCircle2 size={14} />
            <span>Workspace system settings saved to Firestore.</span>
          </div>
        ) : null}

        <form onSubmit={handleSaveSystem} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Default Lead Priority</label>
              <select
                disabled={!permissions.canManageSettings}
                value={sysForm.defaultLeadPriority}
                onChange={(e) =>
                  setSysForm((s) => ({
                    ...s,
                    defaultLeadPriority: e.target.value as LeadPriority,
                  }))
                }
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-60"
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Default Follow-up Window (Days)
              </label>
              <input
                type="number"
                min={1}
                max={90}
                disabled={!permissions.canManageSettings}
                value={sysForm.defaultFollowUpDays}
                onChange={(e) =>
                  setSysForm((s) => ({
                    ...s,
                    defaultFollowUpDays: Number(e.target.value),
                  }))
                }
                className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Default Timezone</label>
              <select
                disabled={!permissions.canManageSettings}
                value={sysForm.defaultTimezone}
                onChange={(e) =>
                  setSysForm((s) => ({ ...s, defaultTimezone: e.target.value }))
                }
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-60"
              >
                {TIMEZONES.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">
                Inquiry Retention Target (Days)
              </label>
              <input
                type="number"
                min={30}
                max={3650}
                disabled={!permissions.canManageSettings}
                value={sysForm.inquiryRetentionDays}
                onChange={(e) =>
                  setSysForm((s) => ({
                    ...s,
                    inquiryRetentionDays: Number(e.target.value),
                  }))
                }
                className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-60"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Archived Record Retention Target (Days)
              </label>
              <input
                type="number"
                min={30}
                max={3650}
                disabled={!permissions.canManageSettings}
                value={sysForm.archiveRetentionDays}
                onChange={(e) =>
                  setSysForm((s) => ({
                    ...s,
                    archiveRetentionDays: Number(e.target.value),
                  }))
                }
                className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-60"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Lead Sources (One per line)
            </label>
            <textarea
              rows={5}
              disabled={!permissions.canManageSettings}
              value={sysForm.leadSourcesText}
              onChange={(e) =>
                setSysForm((s) => ({ ...s, leadSourcesText: e.target.value }))
              }
              className="w-full p-3 text-xs font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-60"
            />
          </div>

          {permissions.canManageSettings ? (
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingSys}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
              >
                {savingSys ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                <span>Save Workspace Settings</span>
              </button>
            </div>
          ) : null}
        </form>
      </section>
    </div>
  );
}
