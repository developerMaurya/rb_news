import { Request, Response, NextFunction } from 'express';
import { NewsletterSubscriber } from './newsletter.model';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { parsePagination } from '../../common/utils/pagination';

export const subscribeNewsletter = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, source } = req.body || {};
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      throw ApiError.badRequest('कृपया एक वैध ईमेल पता दर्ज करें (Valid Email required)');
    }

    const cleanEmail = email.trim().toLowerCase();
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '';

    let subscriber = await NewsletterSubscriber.findOne({ email: cleanEmail });
    if (subscriber) {
      if (subscriber.status !== 'ACTIVE') {
        subscriber.status = 'ACTIVE';
        await subscriber.save();
      }
      return sendSuccess(res, 'आप पहले से ही न्यूज़लेटर की सदस्यता ले चुके हैं!', subscriber);
    }

    subscriber = await NewsletterSubscriber.create({
      email: cleanEmail,
      source: source || 'FOOTER_SIGNUP',
      status: 'ACTIVE',
      ipAddress: clientIp,
    });

    return sendSuccess(res, '🎉 न्यूज़लेटर सदस्यता सफलतापूर्वक दर्ज हो गई!', subscriber, 201);
  } catch (error) {
    next(error);
  }
};

export const getNewsletterSubscribers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { search, searchKeyword } = req.body || {};
    const filter: Record<string, unknown> = {};

    const searchStr = search || searchKeyword || req.query.search;
    if (searchStr) {
      filter.email = new RegExp(String(searchStr), 'i');
    }

    const [subscribers, total] = await Promise.all([
      NewsletterSubscriber.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      NewsletterSubscriber.countDocuments(filter),
    ]);

    return sendPaginated(res, 'न्यूज़लेटर सब्सक्राइबर्स सूची लोड हो गई', subscribers, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const deleteNewsletterSubscriber = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, email } = req.body || {};
    if (id) {
      await NewsletterSubscriber.findByIdAndDelete(id);
    } else if (email) {
      await NewsletterSubscriber.findOneAndDelete({ email: email.trim().toLowerCase() });
    } else {
      throw ApiError.badRequest('ID या email आवश्यक है');
    }
    return sendSuccess(res, 'सब्सक्राइबर हटा दिया गया', {});
  } catch (error) {
    next(error);
  }
};
