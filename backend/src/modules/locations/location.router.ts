import { Router } from 'express';
import {
  getStates,
  getStateById,
  getStateBySlug,
  createState,
  updateState,
  updateStateStatus,
  deleteState,
  getDistricts,
  getDistrictById,
  getDistrictBySlug,
  createDistrict,
  updateDistrict,
  updateDistrictStatus,
  deleteDistrict,
  getTehsils,
  getTehsilById,
  getTehsilBySlug,
  createTehsil,
  updateTehsil,
  updateTehsilStatus,
  deleteTehsil,
} from './location.controller';
import {
  getStateNews,
  getDistrictNews,
  getTehsilNews,
} from '../discovery/feed.controller';
import { validateRequest } from '../../middleware/validation.middleware';
import { authenticate, optionalAuthenticate, requirePermission } from '../../middleware/auth.middleware';
import {
  createStateSchema,
  updateStateSchema,
  createDistrictSchema,
  updateDistrictSchema,
  createTehsilSchema,
  updateTehsilSchema,
  updateStatusSchema,
} from './location.schema';

export const stateRouter = Router();
export const districtRouter = Router();
export const tehsilRouter = Router();

// --- STATE ROUTES ---
stateRouter.get('/', optionalAuthenticate, getStates);
stateRouter.post('/', optionalAuthenticate, getStates);
stateRouter.post('/list', optionalAuthenticate, getStates);
stateRouter.post('/query', optionalAuthenticate, getStates);

stateRouter.get('/by-slug', optionalAuthenticate, getStateBySlug);
stateRouter.post('/by-slug', optionalAuthenticate, getStateBySlug);
stateRouter.get('/by-slug/:slug', optionalAuthenticate, getStateBySlug);
stateRouter.post('/by-slug/:slug', optionalAuthenticate, getStateBySlug);
stateRouter.get('/slug', optionalAuthenticate, getStateBySlug);
stateRouter.post('/slug', optionalAuthenticate, getStateBySlug);
stateRouter.get('/slug/:slug', optionalAuthenticate, getStateBySlug);
stateRouter.post('/slug/:slug', optionalAuthenticate, getStateBySlug);

stateRouter.get('/details', optionalAuthenticate, getStateById);
stateRouter.post('/details', optionalAuthenticate, getStateById);
stateRouter.get('/by-id', optionalAuthenticate, getStateById);
stateRouter.post('/by-id', optionalAuthenticate, getStateById);

stateRouter.post(
  '/create',
  authenticate,
  requirePermission('location.create'),
  validateRequest(createStateSchema),
  createState,
);

stateRouter.post(
  '/update',
  authenticate,
  requirePermission('location.update'),
  validateRequest(updateStateSchema),
  updateState,
);

stateRouter.post(
  '/status',
  authenticate,
  requirePermission('location.update'),
  validateRequest(updateStatusSchema),
  updateStateStatus,
);

stateRouter.post(
  '/delete',
  authenticate,
  requirePermission('location.delete'),
  deleteState,
);

// Sub-routes for State News and Details by Param Slug
stateRouter.get('/:slug/news', optionalAuthenticate, getStateNews);
stateRouter.post('/:slug/news', optionalAuthenticate, getStateNews);
stateRouter.get('/:slug', optionalAuthenticate, getStateBySlug);

// --- DISTRICT ROUTES ---
districtRouter.get('/', optionalAuthenticate, getDistricts);
districtRouter.post('/', optionalAuthenticate, getDistricts);
districtRouter.post('/list', optionalAuthenticate, getDistricts);
districtRouter.post('/query', optionalAuthenticate, getDistricts);

districtRouter.get('/by-slug', optionalAuthenticate, getDistrictBySlug);
districtRouter.post('/by-slug', optionalAuthenticate, getDistrictBySlug);
districtRouter.get('/by-slug/:slug', optionalAuthenticate, getDistrictBySlug);
districtRouter.post('/by-slug/:slug', optionalAuthenticate, getDistrictBySlug);
districtRouter.get('/slug', optionalAuthenticate, getDistrictBySlug);
districtRouter.post('/slug', optionalAuthenticate, getDistrictBySlug);
districtRouter.get('/slug/:slug', optionalAuthenticate, getDistrictBySlug);
districtRouter.post('/slug/:slug', optionalAuthenticate, getDistrictBySlug);

districtRouter.get('/details', optionalAuthenticate, getDistrictById);
districtRouter.post('/details', optionalAuthenticate, getDistrictById);
districtRouter.get('/by-id', optionalAuthenticate, getDistrictById);
districtRouter.post('/by-id', optionalAuthenticate, getDistrictById);

districtRouter.post(
  '/create',
  authenticate,
  requirePermission('location.create'),
  validateRequest(createDistrictSchema),
  createDistrict,
);

districtRouter.post(
  '/update',
  authenticate,
  requirePermission('location.update'),
  validateRequest(updateDistrictSchema),
  updateDistrict,
);

districtRouter.post(
  '/status',
  authenticate,
  requirePermission('location.update'),
  validateRequest(updateStatusSchema),
  updateDistrictStatus,
);

districtRouter.post(
  '/delete',
  authenticate,
  requirePermission('location.delete'),
  deleteDistrict,
);

// Sub-routes for District News and Details by Param Slug
districtRouter.get('/:slug/news', optionalAuthenticate, getDistrictNews);
districtRouter.post('/:slug/news', optionalAuthenticate, getDistrictNews);
districtRouter.get('/:slug', optionalAuthenticate, getDistrictBySlug);

// --- TEHSIL ROUTES ---
tehsilRouter.get('/', optionalAuthenticate, getTehsils);
tehsilRouter.post('/', optionalAuthenticate, getTehsils);
tehsilRouter.post('/list', optionalAuthenticate, getTehsils);
tehsilRouter.post('/query', optionalAuthenticate, getTehsils);

tehsilRouter.get('/by-slug', optionalAuthenticate, getTehsilBySlug);
tehsilRouter.post('/by-slug', optionalAuthenticate, getTehsilBySlug);
tehsilRouter.get('/by-slug/:slug', optionalAuthenticate, getTehsilBySlug);
tehsilRouter.post('/by-slug/:slug', optionalAuthenticate, getTehsilBySlug);
tehsilRouter.get('/slug', optionalAuthenticate, getTehsilBySlug);
tehsilRouter.post('/slug', optionalAuthenticate, getTehsilBySlug);
tehsilRouter.get('/slug/:slug', optionalAuthenticate, getTehsilBySlug);
tehsilRouter.post('/slug/:slug', optionalAuthenticate, getTehsilBySlug);

tehsilRouter.get('/details', optionalAuthenticate, getTehsilById);
tehsilRouter.post('/details', optionalAuthenticate, getTehsilById);
tehsilRouter.get('/by-id', optionalAuthenticate, getTehsilById);
tehsilRouter.post('/by-id', optionalAuthenticate, getTehsilById);

tehsilRouter.post(
  '/create',
  authenticate,
  requirePermission('location.create'),
  validateRequest(createTehsilSchema),
  createTehsil,
);

tehsilRouter.post(
  '/update',
  authenticate,
  requirePermission('location.update'),
  validateRequest(updateTehsilSchema),
  updateTehsil,
);

tehsilRouter.post(
  '/status',
  authenticate,
  requirePermission('location.update'),
  validateRequest(updateStatusSchema),
  updateTehsilStatus,
);

tehsilRouter.post(
  '/delete',
  authenticate,
  requirePermission('location.delete'),
  deleteTehsil,
);

// Sub-routes for Tehsil News and Details by Param Slug
tehsilRouter.get('/:slug/news', optionalAuthenticate, getTehsilNews);
tehsilRouter.post('/:slug/news', optionalAuthenticate, getTehsilNews);
tehsilRouter.get('/:slug', optionalAuthenticate, getTehsilBySlug);
