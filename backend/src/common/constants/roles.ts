export enum SystemRoles {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  EDITOR = 'EDITOR',
  REPORTER = 'REPORTER',
  CONTENT_MANAGER = 'CONTENT_MANAGER',
  AD_MANAGER = 'AD_MANAGER',
  USER = 'USER',
}

export const ALL_ROLES = Object.values(SystemRoles);

// Roles that cannot be chosen by public registration
export const ADMINISTRATIVE_ROLES = [
  SystemRoles.SUPER_ADMIN,
  SystemRoles.ADMIN,
  SystemRoles.EDITOR,
  SystemRoles.REPORTER,
  SystemRoles.CONTENT_MANAGER,
  SystemRoles.AD_MANAGER,
];
