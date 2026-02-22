import express from 'express';
import { validate } from '../middleware/validate.js';
import { auth, authorize } from '../middleware/authMiddleware.js';
import {
    createSalaryConfigSchema
} from '../validations/salaryConfigValidation.js';
import {
    createSalaryConfig,
    getCurrentSalaryConfig,
    getSalaryHistory
} from '../controllers/salaryConfigController.js';

const router = express.Router();

// All routes require authentication and ADMIN/SUPER_ADMIN roles
router.use(auth, authorize('ADMIN', 'SUPER_ADMIN'));

router.post('/', validate(createSalaryConfigSchema), createSalaryConfig);
router.get('/current/:employeeId', getCurrentSalaryConfig);
router.get('/history/:employeeId', getSalaryHistory);

export default router;
