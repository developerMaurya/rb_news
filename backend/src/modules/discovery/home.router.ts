import { Router } from 'express';
import { getHomepageData } from './home.controller';
import { optionalAuthenticate } from '../../middleware/auth.middleware';

export const homeRouter = Router();

homeRouter.get('/', optionalAuthenticate, getHomepageData);
homeRouter.post('/', optionalAuthenticate, getHomepageData);
homeRouter.post('/list', optionalAuthenticate, getHomepageData);
homeRouter.post('/query', optionalAuthenticate, getHomepageData);
