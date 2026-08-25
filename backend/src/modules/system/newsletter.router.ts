import { Router } from 'express';
import {
  subscribeNewsletter,
  getNewsletterSubscribers,
  deleteNewsletterSubscriber,
} from './newsletter.controller';
import { optionalAuthenticate } from '../../middleware/auth.middleware';

export const newsletterRouter = Router();

newsletterRouter.post('/subscribe', optionalAuthenticate, subscribeNewsletter);
newsletterRouter.post('/list', optionalAuthenticate, getNewsletterSubscribers);
newsletterRouter.get('/list', optionalAuthenticate, getNewsletterSubscribers);
newsletterRouter.post('/delete', optionalAuthenticate, deleteNewsletterSubscriber);
