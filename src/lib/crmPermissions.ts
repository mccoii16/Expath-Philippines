import { INITIAL_SUPER_ADMIN_EMAIL, type CrmRole } from './crmTypes';

export interface RolePermissions {
  canManageUsers: boolean;
  canManageIntegrations: boolean;
  canManageSettings: boolean;
  canPublishTestimonials: boolean;
  canDeleteTestimonials: boolean;
  canEditTestimonials: boolean;
  canExportBulkData: boolean;
  canDeleteRecords: boolean;
  canAssignStaff: boolean;
  canViewActivityLogs: boolean;
}

export function getRolePermissions(role: CrmRole | null | undefined): RolePermissions {
  if (role === 'super_admin') {
    return {
      canManageUsers: true,
      canManageIntegrations: true,
      canManageSettings: true,
      canPublishTestimonials: true,
      canDeleteTestimonials: true,
      canEditTestimonials: true,
      canExportBulkData: true,
      canDeleteRecords: true,
      canAssignStaff: true,
      canViewActivityLogs: true,
    };
  }

  if (role === 'admin') {
    return {
      canManageUsers: false,
      canManageIntegrations: false,
      canManageSettings: false,
      canPublishTestimonials: true,
      canDeleteTestimonials: true,
      canEditTestimonials: true,
      canExportBulkData: true,
      canDeleteRecords: false,
      canAssignStaff: true,
      canViewActivityLogs: true,
    };
  }

  if (role === 'staff') {
    return {
      canManageUsers: false,
      canManageIntegrations: false,
      canManageSettings: false,
      canPublishTestimonials: false,
      canDeleteTestimonials: false,
      canEditTestimonials: false,
      canExportBulkData: false,
      canDeleteRecords: false,
      canAssignStaff: false,
      canViewActivityLogs: true,
    };
  }

  return {
    canManageUsers: false,
    canManageIntegrations: false,
    canManageSettings: false,
    canPublishTestimonials: false,
    canDeleteTestimonials: false,
    canEditTestimonials: false,
    canExportBulkData: false,
    canDeleteRecords: false,
    canAssignStaff: false,
    canViewActivityLogs: false,
  };
}

export function isProtectedSuperAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === INITIAL_SUPER_ADMIN_EMAIL;
}

export function canModifyUserAccount(
  actorRole: CrmRole,
  targetEmail: string,
  nextRole: CrmRole,
  nextStatus: 'active' | 'inactive'
): { allowed: boolean; reason?: string } {
  if (actorRole !== 'super_admin') {
    return { allowed: false, reason: 'Only Super Administrators can manage user accounts.' };
  }
  if (isProtectedSuperAdminEmail(targetEmail)) {
    if (nextRole !== 'super_admin' || nextStatus !== 'active') {
      return {
        allowed: false,
        reason: 'The initial Super Administrator account cannot be demoted or deactivated.',
      };
    }
  }
  return { allowed: true };
}

export function formatRoleLabel(role: CrmRole): string {
  if (role === 'super_admin') return 'Super Admin';
  if (role === 'admin') return 'Admin';
  return 'Staff';
}
