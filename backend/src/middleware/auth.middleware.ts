/* eslint-disable @typescript-eslint/no-namespace */
import { Request, Response, NextFunction } from 'express';
import { verifyJwtToken } from '../common/utils/jwt';
import { ApiError } from '../common/errors/apiError';
import { User, UserStatus } from '../modules/users/user.model';
import { UserSession } from '../modules/auth/userSession.model';
import { SystemRoles } from '../common/constants/roles';
import { ROLE_PERMISSION_MAP, ALL_PERMISSIONS } from '../common/constants/permissions';

export interface AuthenticatedUser {
  id: string;
  email: string;
  roleCodes: string[];
  role?: string;
  permissions: string[];
  sessionId: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export const authenticate = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw ApiError.unauthorized('Bearer token required in Authorization header');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw ApiError.unauthorized('Token missing from Authorization header');
    }

    let payload;
    try {
      payload = verifyJwtToken(token);
    } catch {
      throw ApiError.unauthorized('Invalid or expired access token');
    }

    if (payload.type !== 'access') {
      throw ApiError.unauthorized('Invalid token type');
    }

    // Verify session active status
    const session = await UserSession.findOne({
      sessionId: payload.sessionId,
      isRevoked: false,
    });

    if (!session || session.expiresAt < new Date()) {
      throw ApiError.unauthorized('Session has been revoked or expired');
    }

    // Verify user active status
    const user = await User.findById(payload.userId);
    if (!user) {
      throw ApiError.unauthorized('Authenticated user no longer exists');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw ApiError.forbidden(`Account status is ${user.status}. Access denied.`);
    }

    // Calculate effective permissions
    let permissionsSet = new Set<string>();
    if (user.roleCodes.includes(SystemRoles.SUPER_ADMIN)) {
      permissionsSet = new Set(ALL_PERMISSIONS);
    } else {
      user.roleCodes.forEach((roleCode) => {
        const perms = ROLE_PERMISSION_MAP[roleCode] || [];
        perms.forEach((p) => permissionsSet.add(p));
      });
    }

    req.user = {
      id: user._id.toString(),
      email: user.email,
      roleCodes: user.roleCodes,
      role: user.roleCodes[0] || 'USER',
      permissions: Array.from(permissionsSet),
      sessionId: session.sessionId,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export const optionalAuthenticate = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  return authenticate(req, res, (err) => {
    if (err) {
      req.user = undefined;
    }
    next();
  });
};

export const requireRole = (...roles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    const hasRole =
      req.user.roleCodes.includes(SystemRoles.SUPER_ADMIN) ||
      roles.some((role) => req.user?.roleCodes.includes(role));

    if (!hasRole) {
      return next(ApiError.forbidden('Insufficient role privileges for this action'));
    }

    next();
  };
};

export const requirePermission = (...requiredPermissions: string[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(ApiError.unauthorized('Authentication required'));
    }

    if (req.user.roleCodes.includes(SystemRoles.SUPER_ADMIN)) {
      return next(); // SUPER_ADMIN has unrestricted permission access
    }

    const hasPermission = requiredPermissions.some((perm) =>
      req.user?.permissions.includes(perm),
    );

    if (!hasPermission) {
      return next(ApiError.forbidden(`Required permission '${requiredPermissions.join(' OR ')}' not granted`));
    }

    next();
  };
};
