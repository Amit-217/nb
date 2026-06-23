import express from 'express';
import { auth, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import {
  createUserSchema,
  updateUserSchema,
  changePasswordSchema
} from '../validations/userValidation.js';
import {
  createUserController,
  getAllUsersController,
  getUserByIdController,
  updateUserController,
  changePasswordController,
  softDeleteUserController,
  hardDeleteUserController,
  getStaffProfile,
} from '../controllers/userController.js';

const router = express.Router();

router.post('/create', auth, authorize('ADMIN', 'SUPER_ADMIN'), validate(createUserSchema), createUserController);

router.get('/', auth, authorize('ADMIN', 'SUPER_ADMIN', 'SUPERVISOR'), getAllUsersController);

router.get('/:id/profile', auth, authorize('ADMIN', 'SUPER_ADMIN', 'SUPERVISOR'), getStaffProfile);

router.get('/:id', auth, getUserByIdController);

router.put('/change-password', auth, validate(changePasswordSchema), changePasswordController);

router.put('/:id', auth, validate(updateUserSchema), updateUserController);

router.delete('/:id/permanent', auth, authorize('SUPER_ADMIN'), hardDeleteUserController);

router.delete('/:id', auth, authorize('ADMIN', 'SUPER_ADMIN'), softDeleteUserController);

export default router;
