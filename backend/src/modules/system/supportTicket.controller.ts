import { Request, Response, NextFunction } from 'express';
import { SupportTicket } from './supportTicket.model';
import { sendSuccess, sendPaginated } from '../../common/utils/response';
import { ApiError } from '../../common/errors/apiError';
import { parsePagination } from '../../common/utils/pagination';

/**
 * POST /api/v1/support/create
 * Create a new Support Ticket (Reporter -> SubAdmin/Admin, SubAdmin -> Admin, Admin -> User)
 */
export const createSupportTicket = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { subject, category, message, recipientRole, attachmentUrl, priority } = req.body || {};
    const userId = req.user?.id;
    const userName = (req.user as any)?.displayName || (req.user as any)?.firstName || req.user?.email || 'User';
    const userRole = req.user?.role || req.user?.roleCodes?.[0] || 'REPORTER';

    if (!subject || typeof subject !== 'string' || !subject.trim()) {
      throw ApiError.badRequest('विषय (Subject) दर्ज करना अनिवार्य है।');
    }
    if (!message || typeof message !== 'string' || !message.trim()) {
      throw ApiError.badRequest('संदेश (Message) दर्ज करना अनिवार्य है।');
    }

    const targetRecipientRole = recipientRole || (userRole === 'REPORTER' ? 'SUB_ADMIN' : 'ADMIN');

    const initialMessage = {
      senderId: userId as any,
      senderName: userName,
      senderRole: userRole,
      message: message.trim(),
      attachmentUrl: attachmentUrl || undefined,
      createdAt: new Date(),
    };

    const ticket = await SupportTicket.create({
      subject: subject.trim(),
      category: category || 'EDITORIAL_SUPPORT',
      senderId: userId as any,
      senderName: userName,
      senderRole: userRole,
      recipientRole: targetRecipientRole,
      messages: [initialMessage],
      status: 'OPEN',
      priority: priority || 'MEDIUM',
    });

    return sendSuccess(res, 'सपोर्ट टिकेट सफलतापूर्वक दर्ज हो गया!', ticket, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * POST/GET /api/v1/support/list
 * Fetch support tickets filtered by user role
 */
export const getSupportTickets = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { limit, skip, getMeta } = parsePagination(req);
    const { status, recipientRole, search } = req.body || {};

    const userId = req.user?.id;
    const userRole = req.user?.role || 'REPORTER';

    const filter: Record<string, unknown> = {};

    if (userRole === 'REPORTER') {
      // Reporters see their own created tickets
      filter.senderId = userId;
    } else if (userRole === 'SUB_ADMIN' || userRole === 'COPY_EDITOR') {
      // SubAdmins see tickets sent to SUB_ADMIN OR tickets created by themselves for ADMIN
      filter.$or = [{ recipientRole: 'SUB_ADMIN' }, { senderId: userId }];
    } else {
      // Admin sees ALL tickets
      if (recipientRole) filter.recipientRole = recipientRole;
    }

    if (status) filter.status = status;

    if (search) {
      const searchRegex = new RegExp(String(search), 'i');
      filter.$or = [{ subject: searchRegex }, { senderName: searchRegex }];
    }

    const [tickets, total] = await Promise.all([
      SupportTicket.find(filter).sort({ updatedAt: -1, createdAt: -1 }).skip(skip).limit(limit),
      SupportTicket.countDocuments(filter),
    ]);

    return sendPaginated(res, 'सपोर्ट टिकेट सूची लोड हो गई', tickets, getMeta(total));
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/support/reply
 * Reply to a Support Ticket with message + optional image attachment
 */
export const replySupportTicket = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { ticketId, message, attachmentUrl, status } = req.body || {};
    const userId = req.user?.id;
    const userName = (req.user as any)?.displayName || (req.user as any)?.firstName || req.user?.email || 'User';
    const userRole = req.user?.role || req.user?.roleCodes?.[0] || 'REPORTER';

    if (!ticketId) throw ApiError.badRequest('Ticket ID आवश्यक है।');
    if (!message || typeof message !== 'string' || !message.trim()) {
      throw ApiError.badRequest('उत्तर संदेश (Reply message) दर्ज करना अनिवार्य है।');
    }

    const ticket = await SupportTicket.findById(ticketId);
    if (!ticket) throw ApiError.notFound('सपोर्ट टिकेट उपलब्ध नहीं है।');

    ticket.messages.push({
      senderId: userId as any,
      senderName: userName,
      senderRole: userRole,
      message: message.trim(),
      attachmentUrl: attachmentUrl || undefined,
      createdAt: new Date(),
    });

    ticket.status = status || (userRole === 'ADMIN' || userRole === 'SUB_ADMIN' ? 'IN_PROGRESS' : 'OPEN');
    ticket.updatedAt = new Date();
    await ticket.save();

    return sendSuccess(res, 'सपोर्ट उत्तर सफलतापूर्वक भेज दिया गया!', ticket);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/v1/support/status
 * Update Support Ticket status
 */
export const updateTicketStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { ticketId, status } = req.body || {};
    if (!ticketId || !status) throw ApiError.badRequest('Ticket ID और Status अनिवार्य हैं।');

    const ticket = await SupportTicket.findById(ticketId);
    if (!ticket) throw ApiError.notFound('सपोर्ट टिकेट नहीं मिला।');

    ticket.status = status;
    ticket.updatedAt = new Date();
    await ticket.save();

    return sendSuccess(res, `टिकेट स्थिति बदलकर ${status} कर दी गई।`, ticket);
  } catch (error) {
    next(error);
  }
};
