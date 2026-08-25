import { Request, Response, NextFunction } from 'express';
import { DashboardService } from './dashboard.service';
import { sendSuccess } from '../../common/utils/response';

export const getDashboardHome = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = (req as any).user || {
      _id: 'guest',
      role: 'USER',
      roleCodes: ['USER'],
      permissions: [],
    };
    const data = await DashboardService.getDashboardHomeData(user);
    return sendSuccess(res, 'Dashboard home data retrieved successfully', data);
  } catch (error) {
    next(error);
  }
};
