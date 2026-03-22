import express from 'express';
import * as feePaymentController from '../controllers/feePaymentController.js';
import { auth, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { createFeePaymentSchema, payRemainingFeeSchema } from '../validations/feePaymentValidation.js';

const router = express.Router();

router.use(auth);
router.use(authorize('ADMIN', 'SUPER_ADMIN'));

router.get('/:admissionId', feePaymentController.getFeesByAdmission);
router.post('/:admissionId/pay', validate(createFeePaymentSchema), feePaymentController.payFee);
router.post('/:admissionId/pay-remaining', validate(payRemainingFeeSchema), feePaymentController.payRemainingFee);

export default router;
