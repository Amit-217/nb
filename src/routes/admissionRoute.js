import express from 'express';
import * as admissionController from '../controllers/admissionController.js';
import { auth, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { createAdmissionSchema, updateAdmissionSchema } from '../validations/admissionValidation.js';

const router = express.Router();

router.use(auth);
router.use(authorize('ADMIN', 'SUPER_ADMIN'));

router.post('/', validate(createAdmissionSchema), admissionController.createAdmission);
router.get('/', admissionController.getAdmissions);
router.get('/:id', admissionController.getAdmissionById);
router.put('/:id', validate(updateAdmissionSchema), admissionController.updateAdmission);

// Delete admission
router.delete('/:id', admissionController.deleteAdmission);
router.put('/:id/complete', admissionController.completeAdmission);

export default router;
