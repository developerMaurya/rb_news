import { Router } from 'express';
import { getProfile, updateProfile, updatePassword } from './userFeatures.controller';
import { authenticate } from '../../middleware/auth.middleware';

/**
 * Profile Router
 * User Profile Management Endpoints
 */
export const profileRouter = Router();

// GET /api/v1/profile (Get Authenticated User Profile)
profileRouter.get('/', authenticate, getProfile);

// PUT /api/v1/profile (Update Authenticated User Profile Details)
profileRouter.put('/', authenticate, updateProfile);

// PUT /api/v1/profile/password (Change Authenticated User Password)
profileRouter.put('/password', authenticate, updatePassword);
