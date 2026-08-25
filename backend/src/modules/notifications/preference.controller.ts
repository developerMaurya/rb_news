import { Request, Response, NextFunction } from 'express';
import { NotificationPreference } from './notificationPreference.model';
import { sendSuccess } from '../../common/utils/response';

export const getPreferences = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    let pref = await NotificationPreference.findOne({ user: userId });

    if (!pref) {
      pref = await NotificationPreference.create({ user: userId });
    }

    return sendSuccess(res, 'Notification preferences retrieved successfully', pref);
  } catch (error) {
    next(error);
  }
};

export const updatePreferences = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    let pref = await NotificationPreference.findOne({ user: userId });

    if (!pref) {
      pref = new NotificationPreference({ user: userId, ...req.body });
    } else {
      Object.assign(pref, req.body);
    }

    await pref.save();

    return sendSuccess(res, 'Notification preferences updated successfully', pref);
  } catch (error) {
    next(error);
  }
};

export const getSubscriptions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const pref = await NotificationPreference.findOne({ user: userId })
      .populate('subscribedCategories', 'name nameHindi slug')
      .populate('subscribedStates', 'name code slug')
      .populate('subscribedDistricts', 'name code slug');

    return sendSuccess(res, 'Topic & location subscriptions retrieved successfully', {
      categories: pref?.subscribedCategories || [],
      states: pref?.subscribedStates || [],
      districts: pref?.subscribedDistricts || [],
    });
  } catch (error) {
    next(error);
  }
};

export const updateSubscriptions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const { categories, states, districts } = req.body;

    let pref = await NotificationPreference.findOne({ user: userId });
    if (!pref) {
      pref = new NotificationPreference({ user: userId });
    }

    if (categories) pref.subscribedCategories = categories;
    if (states) pref.subscribedStates = states;
    if (districts) pref.subscribedDistricts = districts;

    await pref.save();

    return sendSuccess(res, 'Topic & location subscriptions updated successfully', {
      categories: pref.subscribedCategories,
      states: pref.subscribedStates,
      districts: pref.subscribedDistricts,
    });
  } catch (error) {
    next(error);
  }
};
