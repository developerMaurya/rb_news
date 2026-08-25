import { Router } from 'express';
import { getDashboardHome } from './dashboard.controller';
import { optionalAuthenticate } from '../../middleware/auth.middleware';

export const dashboardRouter = Router();

dashboardRouter.post('/', optionalAuthenticate, getDashboardHome);
dashboardRouter.post('/home', optionalAuthenticate, getDashboardHome);
