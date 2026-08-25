import React from 'react';
import { useAuthStore } from '../../stores/authStore';
import { SystemRoles, SystemPermissions } from '../../types';

export interface PermissionGuardProps {
  permission?: SystemPermissions | string;
  permissions?: (SystemPermissions | string)[];
  requireAll?: boolean;
  role?: SystemRoles | string;
  roles?: (SystemRoles | string)[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  permissions = [],
  requireAll = false,
  role,
  roles = [],
  fallback = null,
  children,
}) => {
  const { user, isAuthenticated } = useAuthStore();

  if (!isAuthenticated || !user) {
    return <>{fallback}</>;
  }

  // Super Admin overrides all permission checks
  const isSuperAdmin = user.roleCodes && user.roleCodes.includes(SystemRoles.SUPER_ADMIN);
  if (isSuperAdmin) {
    return <>{children}</>;
  }

  // 1. Role Check
  const checkRoles = role ? [role] : roles;
  if (checkRoles.length > 0) {
    const hasRole = user.roleCodes && user.roleCodes.some((r) => checkRoles.includes(r as any));
    if (!hasRole) return <>{fallback}</>;
  }

  // 2. Permission Check
  const checkPermissions = permission ? [permission] : permissions;
  if (checkPermissions.length > 0) {
    const userPermissions = user.permissions || [];
    if (requireAll) {
      const hasAll = checkPermissions.every((p) => userPermissions.includes(p));
      if (!hasAll) return <>{fallback}</>;
    } else {
      const hasAny = checkPermissions.some((p) => userPermissions.includes(p));
      if (!hasAny) return <>{fallback}</>;
    }
  }

  return <>{children}</>;
};

export const RoleGuard: React.FC<{ roles: (SystemRoles | string)[]; fallback?: React.ReactNode; children: React.ReactNode }> = ({
  roles,
  fallback = null,
  children,
}) => {
  return <PermissionGuard roles={roles} fallback={fallback}>{children}</PermissionGuard>;
};
