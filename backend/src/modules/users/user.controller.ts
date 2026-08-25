import { Request, Response, NextFunction } from 'express';
import { User, UserStatus } from './user.model';
import { Role } from '../roles/role.model';
import { SystemRoles } from '../../common/constants/roles';
import { parsePagination } from '../../common/utils/pagination';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

/**
 * Check if the target user is the last active SUPER_ADMIN
 */
const isLastActiveSuperAdmin = async (userId: string): Promise<boolean> => {
  const targetUser = await User.findById(userId);
  if (!targetUser || !targetUser.roleCodes.includes(SystemRoles.SUPER_ADMIN)) {
    return false;
  }

  const superAdminCount = await User.countDocuments({
    roleCodes: SystemRoles.SUPER_ADMIN,
    status: UserStatus.ACTIVE,
  });

  return superAdminCount <= 1;
};

export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { search, searchKeyword, role, status } = getRequestParams(req);

    const filter: Record<string, unknown> = {};

    if (status) {
      filter.status = status;
    }

    if (role) {
      filter.roleCodes = role;
    }

    const searchStr = search || searchKeyword;
    if (searchStr) {
      const searchRegex = new RegExp(String(searchStr), 'i');
      filter.$or = [
        { displayName: searchRegex },
        { email: searchRegex },
        { username: searchRegex },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-passwordHash'),
      User.countDocuments(filter),
    ]);

    return sendPaginated(res, 'Users retrieved successfully', users, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid user ID format');
    }

    const user = await User.findById(id).select('-passwordHash').populate('roles');
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    return sendSuccess(res, 'User retrieved successfully', user);
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { firstName, lastName, email, password, phone, username, roleCodes, bio, avatar } = req.body;
    const actorRoleCodes = req.user?.roleCodes || [];

    // Privilege escalation safeguard: non-super-admins cannot assign SUPER_ADMIN role
    if (roleCodes.includes(SystemRoles.SUPER_ADMIN) && !actorRoleCodes.includes(SystemRoles.SUPER_ADMIN)) {
      throw ApiError.forbidden('Only a Super Admin can create Super Admin users');
    }

    const existingUser = await User.findOne({
      $or: [{ email }, ...(username ? [{ username }] : [])],
    });

    if (existingUser) {
      throw ApiError.badRequest('User with this email or username already exists');
    }

    const roles = await Role.find({ name: { $in: roleCodes } });
    if (roles.length === 0) {
      throw ApiError.badRequest('Invalid or nonexistent role codes provided');
    }

    const roleIds = roles.map((r) => r._id);
    const validRoleCodes = roles.map((r) => r.name);

    const displayName = `${firstName} ${lastName || ''}`.trim();

    const newUser = await User.create({
      firstName,
      lastName,
      displayName,
      email,
      phone,
      username,
      passwordHash: password,
      roles: roleIds,
      roleCodes: validRoleCodes,
      bio,
      avatar,
      status: UserStatus.ACTIVE,
    });

    await logAudit({
      actorUserId: req.user?.id,
      action: 'USER_CREATE',
      resource: 'User',
      resourceId: newUser._id.toString(),
      req,
      details: { email, roleCodes: validRoleCodes },
    });

    return sendSuccess(
      res,
      'User created successfully',
      {
        id: newUser._id,
        displayName: newUser.displayName,
        email: newUser.email,
        roleCodes: newUser.roleCodes,
        status: newUser.status,
      },
      201,
    );
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, firstName, lastName, phone, bio, avatar } = getRequestParams(req);
    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid user ID format');
    }

    const user = await User.findById(id);
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phone !== undefined) user.phone = phone;
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;

    if (firstName || lastName) {
      user.displayName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    }

    await user.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'USER_UPDATE',
      resource: 'User',
      resourceId: user._id.toString(),
      req,
    });

    return sendSuccess(res, 'User updated successfully', {
      id: user._id,
      displayName: user.displayName,
      email: user.email,
      phone: user.phone,
      roleCodes: user.roleCodes,
      status: user.status,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, status } = getRequestParams(req);

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid user ID format');
    }

    if (status !== UserStatus.ACTIVE && (await isLastActiveSuperAdmin(id))) {
      throw ApiError.forbidden('Cannot deactivate or lock the last active Super Admin account');
    }

    const user = await User.findById(id);
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    user.status = status;
    await user.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'USER_STATUS_CHANGE',
      resource: 'User',
      resourceId: user._id.toString(),
      req,
      details: { newStatus: status },
    });

    return sendSuccess(res, `User status updated to ${status}`, {
      id: user._id,
      status: user.status,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserRoles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, roleCodes } = getRequestParams(req);
    const actorRoleCodes = req.user?.roleCodes || [];

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid user ID format');
    }

    // Privilege escalation safeguard
    if (roleCodes.includes(SystemRoles.SUPER_ADMIN) && !actorRoleCodes.includes(SystemRoles.SUPER_ADMIN)) {
      throw ApiError.forbidden('Only a Super Admin can assign the Super Admin role');
    }

    // Protection for last active Super Admin
    if (!roleCodes.includes(SystemRoles.SUPER_ADMIN) && (await isLastActiveSuperAdmin(id))) {
      throw ApiError.forbidden('Cannot remove Super Admin role from the last active Super Admin');
    }

    const roles = await Role.find({ name: { $in: roleCodes } });
    if (roles.length === 0) {
      throw ApiError.badRequest('Invalid role codes provided');
    }

    const roleIds = roles.map((r) => r._id);
    const validRoleCodes = roles.map((r) => r.name);

    const user = await User.findById(id);
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    user.roles = roleIds;
    user.roleCodes = validRoleCodes;
    await user.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'USER_ROLE_ASSIGNMENT',
      resource: 'User',
      resourceId: user._id.toString(),
      req,
      details: { newRoleCodes: validRoleCodes },
    });

    return sendSuccess(res, 'User roles updated successfully', {
      id: user._id,
      roleCodes: user.roleCodes,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid user ID format');
    }

    if (await isLastActiveSuperAdmin(id)) {
      throw ApiError.forbidden('Cannot delete the last active Super Admin user account');
    }

    const user = await User.findByIdAndDelete(id);
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    await logAudit({
      actorUserId: req.user?.id,
      action: 'USER_DELETE',
      resource: 'User',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'User deleted successfully', {});
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { firstName, lastName, phone, bio, avatar } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    if (firstName !== undefined) user.firstName = firstName;
    if (lastName !== undefined) user.lastName = lastName;
    if (phone !== undefined) user.phone = phone;
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;

    if (firstName || lastName) {
      user.displayName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    }

    await user.save();

    return sendSuccess(res, 'Profile updated successfully', {
      id: user._id,
      displayName: user.displayName,
      email: user.email,
      phone: user.phone,
      bio: user.bio,
      avatar: user.avatar,
    });
  } catch (error) {
    next(error);
  }
};
