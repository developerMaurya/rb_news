import { Router } from 'express';
import * as roleController from './role.controller';
import { authenticate, requirePermission } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import { createRoleSchema, updateRoleSchema } from './role.schema';
import { SystemPermissions } from '../../common/constants/permissions';

const router = Router();

router.use(authenticate);

router.post('/', requirePermission(SystemPermissions.ROLES_VIEW), roleController.getRoles);
router.post('/list', requirePermission(SystemPermissions.ROLES_VIEW), roleController.getRoles);
router.post('/query', requirePermission(SystemPermissions.ROLES_VIEW), roleController.getRoles);

router.post('/details', requirePermission(SystemPermissions.ROLES_VIEW), roleController.getRoleById);
router.post('/by-id', requirePermission(SystemPermissions.ROLES_VIEW), roleController.getRoleById);

router.post('/create', requirePermission(SystemPermissions.ROLES_CREATE), validateRequest(createRoleSchema), roleController.createRole);
router.post('/update', requirePermission(SystemPermissions.ROLES_UPDATE), validateRequest(updateRoleSchema), roleController.updateRole);
router.post('/delete', requirePermission(SystemPermissions.ROLES_DELETE), roleController.deleteRole);

export const roleRouter = router;
