import { Router } from 'express';
import * as userController from './user.controller';
import { authenticate, requirePermission } from '../../middleware/auth.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import {
  createUserSchema,
  updateUserSchema,
  updateStatusSchema,
  updateRolesSchema,
  updateProfileSchema,
} from './user.schema';
import { SystemPermissions } from '../../common/constants/permissions';

const router = Router();

router.use(authenticate);

router.post('/me', validateRequest(updateProfileSchema), userController.updateProfile);
router.put('/me', validateRequest(updateProfileSchema), userController.updateProfile);

router.post('/', requirePermission(SystemPermissions.USERS_VIEW), userController.getUsers);
router.post('/list', requirePermission(SystemPermissions.USERS_VIEW), userController.getUsers);
router.post('/query', requirePermission(SystemPermissions.USERS_VIEW), userController.getUsers);

router.post('/create', requirePermission(SystemPermissions.USERS_CREATE), validateRequest(createUserSchema), userController.createUser);

router.post('/details', requirePermission(SystemPermissions.USERS_VIEW), userController.getUserById);
router.post('/by-id', requirePermission(SystemPermissions.USERS_VIEW), userController.getUserById);

router.post('/update', requirePermission(SystemPermissions.USERS_UPDATE), validateRequest(updateUserSchema), userController.updateUser);
router.post('/delete', requirePermission(SystemPermissions.USERS_DELETE), userController.deleteUser);

router.post('/status', requirePermission(SystemPermissions.USERS_MANAGE), validateRequest(updateStatusSchema), userController.updateUserStatus);
router.post('/roles', requirePermission(SystemPermissions.ROLES_MANAGE), validateRequest(updateRolesSchema), userController.updateUserRoles);

export const userRouter = router;
