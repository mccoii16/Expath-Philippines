import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AdminAuthProvider, useAdminAuth } from './AdminAuthContext';
import { AdminDataProvider } from './AdminDataContext';
import { AdminSheetsSyncProvider } from './AdminSheetsSyncContext';
import { AdminErrorBoundary } from './AdminErrorBoundary';
import { AdminLayout } from './AdminLayout';
import { AdminLoginPage } from './pages/AdminLoginPage';

const AdminOverviewPage = lazy(() =>
  import('./pages/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminInquiriesPage = lazy(() =>
  import('./pages/AdminInquiriesPage').then((m) => ({ default: m.AdminInquiriesPage }))
);
const AdminInquiryDetailPage = lazy(() =>
  import('./pages/AdminInquiryDetailPage').then((m) => ({
    default: m.AdminInquiryDetailPage,
  }))
);
const AdminLeadsPage = lazy(() =>
  import('./pages/AdminLeadsPage').then((m) => ({ default: m.AdminLeadsPage }))
);
const AdminLeadDetailPage = lazy(() =>
  import('./pages/AdminLeadDetailPage').then((m) => ({
    default: m.AdminLeadDetailPage,
  }))
);
const AdminFollowUpsPage = lazy(() =>
  import('./pages/AdminFollowUpsPage').then((m) => ({ default: m.AdminFollowUpsPage }))
);
const AdminTestimonialsPage = lazy(() =>
  import('./pages/AdminTestimonialsPage').then((m) => ({
    default: m.AdminTestimonialsPage,
  }))
);
const AdminIntegrationsPage = lazy(() =>
  import('./pages/AdminIntegrationsPage').then((m) => ({
    default: m.AdminIntegrationsPage,
  }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminUsersPage = lazy(() =>
  import('./pages/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminActivityPage = lazy(() =>
  import('./pages/AdminActivityPage').then((m) => ({ default: m.AdminActivityPage }))
);

function ProtectedAdminWorkspace() {
  const { status } = useAdminAuth();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-[#091224] text-white flex flex-col items-center justify-center gap-3 text-sm">
        <Loader2 size={24} className="animate-spin text-[#F5C400]" />
        <span className="text-white/75">Verifying Expath Management Portal session...</span>
      </div>
    );
  }

  if (status !== 'authorized') {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return (
    <AdminDataProvider>
      <AdminSheetsSyncProvider>
        <AdminLayout>
          <Suspense
            fallback={
              <div className="py-20 flex items-center justify-center gap-2.5 text-sm text-slate-500 dark:text-slate-400">
                <Loader2 size={18} className="animate-spin text-[#F5C400]" />
                <span>Loading workspace view...</span>
              </div>
            }
          >
            <Routes>
              <Route index element={<AdminOverviewPage />} />
              <Route path="inquiries" element={<AdminInquiriesPage />} />
              <Route path="inquiries/:id" element={<AdminInquiryDetailPage />} />
              <Route path="leads" element={<AdminLeadsPage />} />
              <Route path="leads/:id" element={<AdminLeadDetailPage />} />
              <Route path="follow-ups" element={<AdminFollowUpsPage />} />
              <Route path="testimonials" element={<AdminTestimonialsPage />} />
              <Route path="integrations" element={<AdminIntegrationsPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
              <Route path="settings/users" element={<AdminUsersPage />} />
              <Route path="activity" element={<AdminActivityPage />} />
              <Route path="*" element={<Navigate to="/admin" replace />} />
            </Routes>
          </Suspense>
        </AdminLayout>
      </AdminSheetsSyncProvider>
    </AdminDataProvider>
  );
}

export function AdminRouter() {
  return (
    <AdminErrorBoundary>
      <AdminAuthProvider>
        <Routes>
          <Route path="login" element={<AdminLoginPage />} />
          <Route path="*" element={<ProtectedAdminWorkspace />} />
        </Routes>
      </AdminAuthProvider>
    </AdminErrorBoundary>
  );
}
