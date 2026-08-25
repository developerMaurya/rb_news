import { Request, Response, NextFunction } from 'express';
import { SOSAlert } from './sosAlert.model';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { parsePagination } from '../../common/utils/pagination';

export const triggerSOSAlert = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { senderName, senderPhone, message, location, latitude, longitude } = req.body || {};
    const clientIp = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '';

    const name = senderName || (req.user as any)?.displayName || (req.user as any)?.firstName || req.user?.email || 'अज्ञात प्रेषक';
    const phone = senderPhone || (req.user as any)?.phone || 'उपलब्ध नहीं';
    const userRole = req.user?.role || req.user?.roleCodes?.[0] || 'USER';

    const finalMessage = (message && String(message).trim())
      ? String(message).trim()
      : '🚨 1-क्लिक आपातकालीन SOS अलर्ट: तत्काल सहायता आवश्यकता (Emergency SOS Triggered)';

    const sos = await SOSAlert.create({
      senderId: req.user?.id ? (req.user.id as any) : undefined,
      senderName: name,
      senderPhone: phone,
      senderRole: userRole,
      message: finalMessage,
      location: location || '📍 लाइव GPS स्थान',
      ipAddress: clientIp,
      latitude: latitude ? Number(latitude) : undefined,
      longitude: longitude ? Number(longitude) : undefined,
      status: 'PENDING',
    });

    return sendSuccess(res, '🚨 आपातकालीन SOS अलर्ट अधिकारियों को प्रेषित कर दिया गया!', sos, 201);
  } catch (error) {
    next(error);
  }
};

export const getSOSAlerts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { status } = req.body || {};

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;

    const [alerts, total] = await Promise.all([
      SOSAlert.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      SOSAlert.countDocuments(filter),
    ]);

    return sendPaginated(res, 'SOS इमरजेंसी अलर्ट्स लोड हो गए', alerts, getMeta(total));
  } catch (error) {
    next(error);
  }
};

export const updateSOSAlertStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id, status } = req.body || {};
    if (!id || !status) throw ApiError.badRequest('Alert ID और Status आवश्यक हैं।');

    const alert = await SOSAlert.findByIdAndUpdate(id, { status }, { new: true });
    if (!alert) throw ApiError.notFound('SOS अलर्ट नहीं मिला।');

    return sendSuccess(res, `SOS अलर्ट स्थिति बदलकर ${status} कर दी गई`, alert);
  } catch (error) {
    next(error);
  }
};
