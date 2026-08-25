import { Router } from 'express';
import {
  createSupportTicket,
  getSupportTickets,
  replySupportTicket,
  updateTicketStatus,
} from './supportTicket.controller';
import { authenticate } from '../../middleware/auth.middleware';

export const supportTicketRouter = Router();

supportTicketRouter.post('/create', authenticate, createSupportTicket);
supportTicketRouter.post('/list', authenticate, getSupportTickets);
supportTicketRouter.get('/list', authenticate, getSupportTickets);
supportTicketRouter.post('/reply', authenticate, replySupportTicket);
supportTicketRouter.post('/status', authenticate, updateTicketStatus);
