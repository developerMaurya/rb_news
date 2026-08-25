import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './analytics.service';
import { sendSuccess } from '../../common/utils/response';
import { getRequestParams } from '../../common/utils/request';

export const recordEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { eventType, resourceType, resourceId, category, state, district, author, deviceType } = req.body;
    const ipAddress = (req.headers['x-forwarded-for'] as string) || req.ip;
    const sessionId = (req.headers['x-session-id'] as string) || undefined;

    const result = await AnalyticsService.recordEvent({
      eventType,
      resourceType,
      resourceId,
      category,
      state,
      district,
      author,
      deviceType,
      ipAddress,
      sessionId,
    });

    return sendSuccess(res, 'Analytics event recorded', result);
  } catch (error) {
    next(error);
  }
};

export const getNewsPerformance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fromDate, toDate, category, state, district, author } = getRequestParams(req);
    const result = await AnalyticsService.getContentPerformance('News', {
      fromDate: fromDate ? String(fromDate) : undefined,
      toDate: toDate ? String(toDate) : undefined,
      category: category ? String(category) : undefined,
      state: state ? String(state) : undefined,
      district: district ? String(district) : undefined,
      author: author ? String(author) : undefined,
    });

    return sendSuccess(res, 'News performance analytics retrieved', result);
  } catch (error) {
    next(error);
  }
};

export const getVideoPerformance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fromDate, toDate, category } = getRequestParams(req);
    const result = await AnalyticsService.getContentPerformance('Video', {
      fromDate: fromDate ? String(fromDate) : undefined,
      toDate: toDate ? String(toDate) : undefined,
      category: category ? String(category) : undefined,
    });

    return sendSuccess(res, 'Video performance analytics retrieved', result);
  } catch (error) {
    next(error);
  }
};

export const getGalleryPerformance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fromDate, toDate, category } = getRequestParams(req);
    const result = await AnalyticsService.getContentPerformance('Gallery', {
      fromDate: fromDate ? String(fromDate) : undefined,
      toDate: toDate ? String(toDate) : undefined,
      category: category ? String(category) : undefined,
    });

    return sendSuccess(res, 'Gallery performance analytics retrieved', result);
  } catch (error) {
    next(error);
  }
};

export const getJobPerformance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fromDate, toDate, category } = getRequestParams(req);
    const result = await AnalyticsService.getContentPerformance('Job', {
      fromDate: fromDate ? String(fromDate) : undefined,
      toDate: toDate ? String(toDate) : undefined,
      category: category ? String(category) : undefined,
    });

    return sendSuccess(res, 'Job performance analytics retrieved', result);
  } catch (error) {
    next(error);
  }
};

export const getSchemePerformance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fromDate, toDate, category } = getRequestParams(req);
    const result = await AnalyticsService.getContentPerformance('Scheme', {
      fromDate: fromDate ? String(fromDate) : undefined,
      toDate: toDate ? String(toDate) : undefined,
      category: category ? String(category) : undefined,
    });

    return sendSuccess(res, 'Scheme performance analytics retrieved', result);
  } catch (error) {
    next(error);
  }
};

export const getAuthorPerformance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fromDate, toDate } = getRequestParams(req);
    const result = await AnalyticsService.getAuthorPerformance({
      fromDate: fromDate ? String(fromDate) : undefined,
      toDate: toDate ? String(toDate) : undefined,
    });

    return sendSuccess(res, 'Author & reporter performance metrics retrieved', result);
  } catch (error) {
    next(error);
  }
};
