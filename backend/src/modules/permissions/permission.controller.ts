import { Request, Response, NextFunction } from 'express';
import { Permission } from './permission.model';
import { sendSuccess } from '../../common/utils/response';

export const getPermissions = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const permissions = await Permission.find().sort({ module: 1, code: 1 });
    return sendSuccess(res, 'Permissions retrieved successfully', permissions);
  } catch (error) {
    next(error);
  }
};
