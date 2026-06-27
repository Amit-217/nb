import express from 'express';
import { auth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import {
  loginSchema,
  studentLoginSchema,
  forgotPasswordSchema,
  resendOtpSchema,
  resetPasswordSchema
} from '../validations/authValidation.js';
import {
  loginController,
  logoutController,
  refreshTokenController,
  forgotPasswordController,
  resendOtpController,
  resetPasswordController
} from '../controllers/authController.js';
import { studentLoginController } from '../controllers/studentAuthController.js';

const router = express.Router();

router.post('/login', validate(loginSchema), loginController);
router.post('/student-login', validate(studentLoginSchema), studentLoginController);
router.post('/logout', auth, logoutController);
router.post('/refresh', refreshTokenController);
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPasswordController);
router.post('/resend-otp', validate(resendOtpSchema), resendOtpController);
router.post('/reset-password', validate(resetPasswordSchema), resetPasswordController);

export default router;
