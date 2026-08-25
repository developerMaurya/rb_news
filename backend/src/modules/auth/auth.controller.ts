import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { User, UserStatus } from '../users/user.model';
import { Role } from '../roles/role.model';
import { UserSession } from './userSession.model';
import { SystemRoles } from '../../common/constants/roles';
import { generateAccessToken, generateRefreshToken, verifyJwtToken } from '../../common/utils/jwt';
import { sendSuccess } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { logAudit } from '../../common/services/audit.service';
import { ROLE_PERMISSION_MAP, ALL_PERMISSIONS } from '../../common/constants/permissions';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000; // 15 minutes lock

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { firstName, lastName, email, password, phone, username } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email }, ...(username ? [{ username }] : [])],
    });

    if (existingUser) {
      throw ApiError.badRequest('User with this email or username already exists');
    }

    // Public registration strictly assigns USER role
    let userRole = await Role.findOne({ name: SystemRoles.USER });
    if (!userRole) {
      userRole = await Role.create({
        name: SystemRoles.USER,
        description: 'Default Reader User',
        isSystemRole: true,
        permissions: [],
      });
    }

    const displayName = `${firstName} ${lastName || ''}`.trim();

    const user = await User.create({
      firstName,
      lastName,
      displayName,
      email,
      phone,
      username,
      passwordHash: password, // Pre-save hook hashes passwordHash
      roles: [userRole._id],
      roleCodes: [SystemRoles.USER],
      status: UserStatus.ACTIVE,
    });

    const sessionId = crypto.randomUUID();
    const accessToken = generateAccessToken(user._id.toString(), sessionId, user.roleCodes, {
      displayName: user.displayName,
      email: user.email,
      status: user.status,
      firstName: user.firstName,
    });
    const refreshToken = generateRefreshToken(user._id.toString(), sessionId);
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await UserSession.create({
      user: user._id,
      sessionId,
      refreshTokenHash,
      deviceInfo: req.headers['user-agent'] || 'Unknown Device',
      ipAddress: req.ip,
      expiresAt,
    });

    await logAudit({
      actorUserId: user._id.toString(),
      action: 'AUTH_REGISTER',
      resource: 'User',
      resourceId: user._id.toString(),
      req,
      details: { email },
    });

    return sendSuccess(
      res,
      'Registration successful',
      {
        token: accessToken,
      },
      201,
    );
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // Check temporary lock
    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const remainingMins = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
      throw ApiError.forbidden(`Account is temporarily locked. Try again in ${remainingMins} minutes.`);
    }

    // Check account status
    if (user.status !== UserStatus.ACTIVE) {
      throw ApiError.forbidden(`Account status is ${user.status}. Please contact support.`);
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockedUntil = new Date(Date.now() + LOCK_TIME_MS);
        user.status = UserStatus.LOCKED;
      }
      await user.save();

      await logAudit({
        actorUserId: user._id.toString(),
        action: 'AUTH_LOGIN_FAILED',
        resource: 'User',
        resourceId: user._id.toString(),
        req,
        details: { email, failedAttempts: user.failedLoginAttempts },
      });

      throw ApiError.unauthorized('Invalid email or password');
    }

    // Reset failed attempts on success
    user.failedLoginAttempts = 0;
    user.lockedUntil = undefined;
    user.lastLoginAt = new Date();
    await user.save();

    const sessionId = crypto.randomUUID();
    const accessToken = generateAccessToken(user._id.toString(), sessionId, user.roleCodes, {
      displayName: user.displayName,
      email: user.email,
      status: user.status,
      firstName: user.firstName,
    });
    const refreshToken = generateRefreshToken(user._id.toString(), sessionId);
    const refreshTokenHash = await bcrypt.hash(refreshToken, 10);

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await UserSession.create({
      user: user._id,
      sessionId,
      refreshTokenHash,
      deviceInfo: req.headers['user-agent'] || 'Unknown Device',
      ipAddress: req.ip,
      expiresAt,
    });

    await logAudit({
      actorUserId: user._id.toString(),
      action: 'AUTH_LOGIN_SUCCESS',
      resource: 'User',
      resourceId: user._id.toString(),
      req,
    });

    return sendSuccess(res, 'Login successful', {
      token: accessToken,
    });
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken: token } = req.body;

    let payload;
    try {
      payload = verifyJwtToken(token);
    } catch {
      throw ApiError.unauthorized('Invalid or expired refresh token');
    }

    if (payload.type !== 'refresh') {
      throw ApiError.unauthorized('Invalid token type');
    }

    const session = await UserSession.findOne({
      sessionId: payload.sessionId,
      isRevoked: false,
    });

    if (!session || session.expiresAt < new Date()) {
      throw ApiError.unauthorized('Session expired or revoked');
    }

    const isMatch = await bcrypt.compare(token, session.refreshTokenHash);
    if (!isMatch) {
      throw ApiError.unauthorized('Invalid refresh token credential');
    }

    const user = await User.findById(payload.userId);
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw ApiError.unauthorized('User account unavailable or inactive');
    }

    // Token Rotation: create new tokens and update session
    const newAccessToken = generateAccessToken(user._id.toString(), session.sessionId, user.roleCodes);
    const newRefreshToken = generateRefreshToken(user._id.toString(), session.sessionId);
    const newRefreshTokenHash = await bcrypt.hash(newRefreshToken, 10);

    session.refreshTokenHash = newRefreshTokenHash;
    session.lastUsedAt = new Date();
    await session.save();

    return sendSuccess(res, 'Token refreshed successfully', {
      token: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userContext = req.user;
    if (userContext?.sessionId) {
      await UserSession.updateOne({ sessionId: userContext.sessionId }, { isRevoked: true });
    }

    await logAudit({
      actorUserId: userContext?.id,
      action: 'AUTH_LOGOUT',
      resource: 'UserSession',
      resourceId: userContext?.sessionId,
      req,
    });

    return sendSuccess(res, 'Logged out successfully', {});
  } catch (error) {
    next(error);
  }
};

export const logoutAll = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (userId) {
      await UserSession.updateMany({ user: userId, isRevoked: false }, { isRevoked: true });
    }

    await logAudit({
      actorUserId: userId,
      action: 'AUTH_LOGOUT_ALL',
      resource: 'UserSession',
      req,
    });

    return sendSuccess(res, 'Logged out from all sessions successfully', {});
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const user = await User.findById(userId).populate({
      path: 'roles',
      populate: { path: 'permissions' },
    });

    if (!user) {
      throw ApiError.notFound('User profile not found');
    }

    // Calculate effective permissions
    let permissionsSet = new Set<string>();

    if (user.roleCodes.includes(SystemRoles.SUPER_ADMIN)) {
      permissionsSet = new Set(ALL_PERMISSIONS);
    } else {
      user.roleCodes.forEach((code) => {
        const perms = ROLE_PERMISSION_MAP[code] || [];
        perms.forEach((p) => permissionsSet.add(p));
      });
    }

    return sendSuccess(res, 'User profile retrieved successfully', {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        displayName: user.displayName,
        email: user.email,
        phone: user.phone,
        username: user.username,
        avatar: user.avatar,
        bio: user.bio,
        status: user.status,
        isEmailVerified: user.isEmailVerified,
        isPhoneVerified: user.isPhoneVerified,
        roleCodes: user.roleCodes,
        permissions: Array.from(permissionsSet),
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(userId).select('+passwordHash');
    if (!user) {
      throw ApiError.notFound('User not found');
    }

    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      throw ApiError.badRequest('Incorrect current password');
    }

    user.passwordHash = newPassword; // Pre-save hook hashes new password & sets passwordChangedAt
    await user.save();

    // Revoke all other active sessions except current session
    if (req.user?.sessionId) {
      await UserSession.updateMany(
        { user: userId, sessionId: { $ne: req.user.sessionId }, isRevoked: false },
        { isRevoked: true },
      );
    }

    await logAudit({
      actorUserId: userId,
      action: 'AUTH_PASSWORD_CHANGE',
      resource: 'User',
      resourceId: userId,
      req,
    });

    return sendSuccess(res, 'Password changed successfully', {});
  } catch (error) {
    next(error);
  }
};
