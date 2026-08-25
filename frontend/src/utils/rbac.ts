import { User, SystemRoles, SystemPermissions } from '../types';

export const hasRole = (user: User | null, role: SystemRoles | string): boolean => {
  if (!user) return false;
  const roleLower = role.toLowerCase();
  if (user.roleCodes?.some((r) => r.toLowerCase() === roleLower)) return true;
  if (typeof user.role === 'string' && user.role.toLowerCase().includes(roleLower)) return true;
  return false;
};

export const hasAnyRole = (
  user: User | null,
  roles: (SystemRoles | string)[],
): boolean => {
  if (!user) return false;
  return roles.some((role) => hasRole(user, role));
};

export const hasPermission = (
  user: User | null,
  permission: SystemPermissions | string,
): boolean => {
  if (!user) return false;
  // SUPER_ADMIN and ADMIN have full implicit access over all administrative tabs
  const roles = user.roleCodes?.map((r) => r.toLowerCase()) || [];
  const userRoleStr = typeof user.role === 'string' ? user.role.toLowerCase() : '';
  if (
    roles.includes('super_admin') ||
    roles.includes('admin') ||
    userRoleStr.includes('admin')
  ) {
    return true;
  }
  return user.permissions?.includes(permission) || false;
};

export const hasAnyPermission = (
  user: User | null,
  permissions: (SystemPermissions | string)[],
): boolean => {
  if (!user) return false;
  if (hasPermission(user, SystemPermissions.PLATFORM_SETTINGS_MANAGE)) return true;
  return permissions.some((permission) => hasPermission(user, permission));
};

export const hasAllPermissions = (
  user: User | null,
  permissions: (SystemPermissions | string)[],
): boolean => {
  if (!user) return false;
  if (hasPermission(user, SystemPermissions.PLATFORM_SETTINGS_MANAGE)) return true;
  return permissions.every((permission) => hasPermission(user, permission));
};

export const canAccessAdmin = (user: User | null): boolean => {
  if (!user || !user.roleCodes) return false;
  const adminRoles = [
    SystemRoles.SUPER_ADMIN,
    SystemRoles.ADMIN,
    SystemRoles.EDITOR,
    SystemRoles.REPORTER,
    SystemRoles.CONTENT_MANAGER,
    SystemRoles.AD_MANAGER,
  ];
  return hasAnyRole(user, adminRoles);
};
