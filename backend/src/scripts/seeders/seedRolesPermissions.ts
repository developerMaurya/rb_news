import { Permission } from '../../modules/permissions/permission.model';
import { Role } from '../../modules/roles/role.model';
import { User, UserStatus } from '../../modules/users/user.model';
import { SystemRoles } from '../../common/constants/roles';
import { ROLE_PERMISSION_MAP, ALL_PERMISSIONS } from '../../common/constants/permissions';

export const seedRolesPermissionsAndUsers = async () => {
  console.log('  └─ [1/6] Seeding Permissions, Roles & System Users...');

  // Permissions
  const permissionsList = ALL_PERMISSIONS.map((code) => {
    const [moduleName] = code.split('.');
    return { code, module: moduleName, description: `Permission for ${code}` };
  });

  const permissionDocs: Record<string, any> = {};
  for (const p of permissionsList) {
    const doc = await Permission.findOneAndUpdate(
      { code: p.code },
      { $setOnInsert: p },
      { upsert: true, new: true }
    );
    permissionDocs[p.code] = doc._id;
  }

  // Roles
  const roleDocs: Record<string, any> = {};
  for (const roleCode of Object.values(SystemRoles)) {
    const permissionCodes = ROLE_PERMISSION_MAP[roleCode] || [];
    const permissionIds = permissionCodes.map((code) => permissionDocs[code]).filter(Boolean);

    const doc = await Role.findOneAndUpdate(
      { name: roleCode },
      {
        name: roleCode,
        description: `${roleCode} System Role`,
        permissions: permissionIds,
        isSystemRole: true,
      },
      { upsert: true, new: true }
    );
    if (doc) roleDocs[roleCode] = doc;
  }

  // System Users
  const seedUsersConfig = [
    { email: 'superadmin@jansamvad.com', password: 'Admin@123456', role: SystemRoles.SUPER_ADMIN, name: 'Super Admin', username: 'superadmin' },
    { email: 'admin@jansamvad.com', password: 'Admin@123456', role: SystemRoles.ADMIN, name: 'Platform Admin', username: 'admin' },
    { email: 'subadmin@jansamvad.com', password: 'Subadmin@123456', role: SystemRoles.EDITOR, name: 'Sub-Admin Editor', username: 'subadmin' },
    { email: 'editor@jansamvad.com', password: 'Editor@123456', role: SystemRoles.EDITOR, name: 'Chief Editor', username: 'editor' },
    { email: 'reporter@jansamvad.com', password: 'Reporter@123456', role: SystemRoles.REPORTER, name: 'Senior Reporter', username: 'reporter' },
    { email: 'user@jansamvad.com', password: 'User@123456', role: SystemRoles.USER, name: 'Citizen Reader', username: 'user' },
  ];

  const userDocs: Record<string, any> = {};
  for (const u of seedUsersConfig) {
    const roleDoc = roleDocs[u.role];
    if (!roleDoc) continue;

    let existing = await User.findOne({ email: u.email });
    if (!existing) {
      existing = await User.create({
        firstName: u.name.split(' ')[0],
        lastName: u.name.split(' ')[1] || 'User',
        displayName: u.name,
        email: u.email,
        username: u.username,
        passwordHash: u.password,
        roles: [roleDoc._id],
        roleCodes: [u.role],
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        isKYCVerified: true,
      });
    }
    userDocs[u.role] = existing;
  }

  return { permissionDocs, roleDocs, userDocs };
};
