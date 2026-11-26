import { useState, type FormEvent } from 'react';
import {
  Edit3,
  Info,
  Loader2,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../AdminAuthContext';
import { useAdminData } from '../AdminDataContext';
import {
  canModifyUserAccount,
  formatRoleLabel,
  isProtectedSuperAdminEmail,
} from '../../lib/crmPermissions';
import { deleteCrmUser, upsertCrmUser } from '../../lib/crmService';
import {
  DEFAULT_TIMEZONE,
  toMillis,
  type CrmRole,
  type CrmUser,
  type CrmUserStatus,
} from '../../lib/crmTypes';
import { formatDateTimeInTimezone } from '../../lib/crmAnalytics';

export function AdminUsersPage() {
  const { crmUser, actor, permissions } = useAdminAuth();
  const { crmUsers, refreshUsers } = useAdminData();
  const tz = crmUser?.timezone || DEFAULT_TIMEZONE;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CrmUser | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CrmUser | null>(null);

  const [form, setForm] = useState({
    email: '',
    name: '',
    role: 'staff' as CrmRole,
    status: 'active' as CrmUserStatus,
  });

  if (!permissions.canManageUsers) {
    return (
      <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center space-y-3 max-w-xl mx-auto">
        <ShieldAlert size={28} className="mx-auto text-amber-500" />
        <h2 className="text-base font-semibold">Super Administrator Access Required</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Only Super Administrators can authorize staff accounts, assign roles, or deactivate
          access.
        </p>
      </div>
    );
  }

  const openCreate = () => {
    setEditing(null);
    setError(null);
    setForm({ email: '', name: '', role: 'staff', status: 'active' });
    setModalOpen(true);
  };

  const openEdit = (u: CrmUser) => {
    setEditing(u);
    setError(null);
    setForm({ email: u.email, name: u.name, role: u.role, status: u.status });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!actor) return;
    setError(null);

    const check = canModifyUserAccount(actor.role, form.email, form.role, form.status);
    if (!check.allowed) {
      setError(check.reason || 'Action not permitted.');
      return;
    }

    setSaving(true);
    try {
      await upsertCrmUser(actor, form);
      await refreshUsers();
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save user.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#101C34] dark:text-white">
            Authorized Personnel & Roles
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pre-authorize Expath staff emails and enforce role-based access in Firestore rules.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#101C34] hover:bg-[#1B2B4B] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold self-start sm:self-auto cursor-pointer"
        >
          <Plus size={14} />
          <span>Authorize Staff Member</span>
        </button>
      </div>

      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101828] flex items-start gap-3 text-xs text-slate-600 dark:text-slate-300">
        <Info size={16} className="shrink-0 mt-0.5 text-[#101C34] dark:text-[#F5C400]" />
        <p className="leading-relaxed">
          Staff added below are immediately authorized to sign in at{' '}
          <code className="font-mono">/admin/login</code> using Google Sign-In with their matching
          verified email address. To also allow Email/Password login, enable Email/Password under
          Firebase Console → Authentication → Sign-in method and add users there.
        </p>
      </div>

      <div className="bg-white dark:bg-[#101828] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Last Login</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {crmUsers.map((u) => {
                const isProtected = isProtectedSuperAdminEmail(u.email);
                return (
                  <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-sm text-[#101C34] dark:text-white flex items-center gap-1.5">
                        <span>{u.name}</span>
                        {isProtected ? (
                          <span
                            title="Protected initial Super Administrator"
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] rounded bg-[#F5C400]/20 text-[#8A6B00] dark:text-[#F5C400]"
                          >
                            <ShieldCheck size={11} />
                            Primary
                          </span>
                        ) : null}
                      </p>
                      <p className="text-slate-500">{u.email}</p>
                    </td>
                    <td className="py-3.5 px-3 font-medium">{formatRoleLabel(u.role)}</td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded border text-[11px] font-medium capitalize ${
                          u.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                            : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-slate-500">
                      {u.lastLoginAt
                        ? formatDateTimeInTimezone(toMillis(u.lastLoginAt), tz)
                        : 'Pending first login'}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(u)}
                        aria-label={`Edit ${u.name}`}
                        className="p-1.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 size={13} />
                      </button>
                      {!isProtected ? (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(u)}
                          aria-label={`Remove ${u.name}`}
                          className="p-1.5 rounded border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setModalOpen(false)} />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Manage authorized staff user"
            className="relative z-10 w-full max-w-md bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <h3 className="text-base font-semibold">
                {editing ? 'Update Staff Account' : 'Authorize Staff Member'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              {error ? (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-xs">
                  {error}
                </div>
              ) : null}
              <div>
                <label className="block text-xs font-medium mb-1">Full Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Email Address *</label>
                <input
                  required
                  type="email"
                  disabled={Boolean(editing)}
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="consultant@expathph.com"
                  className="w-full h-9 px-3 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-60"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1">Role</label>
                  <select
                    disabled={isProtectedSuperAdminEmail(form.email)}
                    value={form.role}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, role: e.target.value as CrmRole }))
                    }
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-60"
                  >
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Status</label>
                  <select
                    disabled={isProtectedSuperAdminEmail(form.email)}
                    value={form.status}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, status: e.target.value as CrmUserStatus }))
                    }
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-60"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#101C34] dark:bg-[#F5C400] dark:text-[#101C34] text-white text-xs font-semibold cursor-pointer"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : null}
                  <span>Save Access</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {/* Delete Modal */}
      {deleteTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setDeleteTarget(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Confirm staff removal"
            className="relative z-10 w-full max-w-md bg-white dark:bg-[#131D31] border border-slate-200 dark:border-slate-700 rounded-xl p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-base font-semibold">Revoke CRM access?</h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Removing <span className="font-semibold">{deleteTarget.email}</span> immediately
              revokes all Firestore CRM access.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  actor &&
                  void deleteCrmUser(actor, deleteTarget).then(() => {
                    setDeleteTarget(null);
                    void refreshUsers();
                  })
                }
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
              >
                Revoke Access
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
