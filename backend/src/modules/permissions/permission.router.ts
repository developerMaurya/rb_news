import { Router } from 'express';
import { getPermissions } from './permission.controller';
import { authenticate, requirePermission } from '../../middleware/auth.middleware';
import { SystemPermissions } from '../../common/constants/permissions';

const router = Router();

router.use(authenticate);

router.post('/', requirePermission(SystemPermissions.PERMISSIONS_VIEW), getPermissions);
router.post('/list', requirePermission(SystemPermissions.PERMISSIONS_VIEW), getPermissions);
router.post('/query', requirePermission(SystemPermissions.PERMISSIONS_VIEW), getPermissions);

export const permissionRouter = router;
