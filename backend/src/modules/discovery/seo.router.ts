import { Router } from 'express';
import { getSeoData } from './seo.controller';
import { optionalAuthenticate } from '../../middleware/auth.middleware';

export const seoRouter = Router();

seoRouter.post('/', optionalAuthenticate, getSeoData);
seoRouter.post('/query', optionalAuthenticate, getSeoData);
