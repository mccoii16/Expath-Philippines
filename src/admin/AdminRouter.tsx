import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AdminAuthProvider, useAdminAuth } from './AdminAuthContext';
import { AdminDataProvider } from './AdminDataContext';
import { AdminSheetsSyncProvider } from './AdminSheetsSyncContext';
import { AdminErrorBoundary } from './AdminErrorBoundary';
import { AdminLayout } from './AdminLayout';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminOverviewPage } from './pages/AdminOverviewPage';
import { AdminInquiriesPage } from './pages/AdminInquiriesPage';
import { AdminInquiryDetailPage } from './pages/AdminInquiryDetailPage';
import { AdminLeadsPage } from './pages/AdminLeadsPage';
import { AdminLeadDetailPage } from './pages/AdminLeadDetailPage';
import { AdminFollowUpsPage } from './pages/AdminFollowUpsPage';
import { AdminTestimonialsPage } from './pages/AdminTestimonialsPage';
import { AdminIntegrationsPage } from './pages/AdminIntegrationsPage';
import { AdminSettingsPage } from './pages/AdminSettingsPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminActivityPage } from './pages/AdminActivityPage';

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
