import { Request, Response, NextFunction } from 'express';
import { Role } from './role.model';
import { Permission } from '../permissions/permission.model';
import { SystemRoles } from '../../common/constants/roles';
import { SystemPermissions } from '../../common/constants/permissions';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';
import { isValidObjectId } from '../../common/utils/sanitize';
import { getRequestParams } from '../../common/utils/request';

export const getRoles = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const roles = await Role.find().populate('permissions');
    return sendSuccess(res, 'Roles retrieved successfully', roles);
  } catch (error) {
    next(error);
  }
};

export const getRoleById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid role ID format');
    }

    const role = await Role.findById(id).populate('permissions');
    if (!role) {
      throw ApiError.notFound('Role not found');
    }

    return sendSuccess(res, 'Role retrieved successfully', role);
  } catch (error) {
    next(error);
  }
};

export const createRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, description, permissionCodes } = req.body;
    const actorRoleCodes = req.user?.roleCodes || [];

    const existingRole = await Role.findOne({ name });
    if (existingRole) {
      throw ApiError.badRequest(`Role '${name}' already exists`);
    }

    // Privilege escalation safeguard: non-Super-Admins cannot assign platform.settings.manage permission
    if (
      permissionCodes.includes(SystemPermissions.PLATFORM_SETTINGS_MANAGE) &&
      !actorRoleCodes.includes(SystemRoles.SUPER_ADMIN)
    ) {
      throw ApiError.forbidden('Only a Super Admin can assign platform setting management permissions');
    }

    const permissions = await Permission.find({ code: { $in: permissionCodes } });
    const permissionIds = permissions.map((p) => p._id);

    const role = await Role.create({
      name,
      description,
      permissions: permissionIds,
      isSystemRole: false,
    });

    await logAudit({
      actorUserId: req.user?.id,
      action: 'ROLE_CREATE',
      resource: 'Role',
      resourceId: role._id.toString(),
      req,
      details: { name, permissionCodes },
    });

    return sendSuccess(res, 'Role created successfully', role, 201);
  } catch (error) {
    next(error);
  }
};

export const updateRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, description, permissionCodes } = getRequestParams(req);
    const actorRoleCodes = req.user?.roleCodes || [];

    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid role ID format');
    }

    const role = await Role.findById(id);
    if (!role) {
      throw ApiError.notFound('Role not found');
    }

    if (description !== undefined) {
      role.description = description;
    }

    if (permissionCodes !== undefined) {
      if (
        permissionCodes.includes(SystemPermissions.PLATFORM_SETTINGS_MANAGE) &&
        !actorRoleCodes.includes(SystemRoles.SUPER_ADMIN)
      ) {
        throw ApiError.forbidden('Only a Super Admin can assign platform setting management permissions');
      }

      const permissions = await Permission.find({ code: { $in: permissionCodes } });
      role.permissions = permissions.map((p) => p._id);
    }

    await role.save();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'ROLE_UPDATE',
      resource: 'Role',
      resourceId: role._id.toString(),
      req,
    });

    return sendSuccess(res, 'Role updated successfully', role);
  } catch (error) {
    next(error);
  }
};

export const deleteRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = getRequestParams(req);
    if (!isValidObjectId(id)) {
      throw ApiError.badRequest('Invalid role ID format');
    }

    const role = await Role.findById(id);
    if (!role) {
      throw ApiError.notFound('Role not found');
    }

    if (role.isSystemRole) {
      throw ApiError.forbidden(`System role '${role.name}' cannot be deleted`);
    }

    await role.deleteOne();

    await logAudit({
      actorUserId: req.user?.id,
      action: 'ROLE_DELETE',
      resource: 'Role',
      resourceId: id,
      req,
    });

    return sendSuccess(res, 'Role deleted successfully', {});
  } catch (error) {
    next(error);
  }
};
