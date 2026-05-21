import express from 'express';
import { validate } from '../middleware/validate.js';
import { auth, authorize } from '../middleware/authMiddleware.js';
import {
    createSalaryConfigSchema
} from '../validations/salaryConfigValidation.js';
import {
    createSalaryConfig,
    getCurrentSalaryConfig,
    getSalaryForDate,
    getSalaryHistory,
    getFutureSalaryConfigs,
    getSalaryConfigOverview,
    getAllSalaryConfigs,
    toggleSalaryConfig
} from '../controllers/salaryConfigController.js';

const router = express.Router();

// All routes require authentication and ADMIN/SUPER_ADMIN roles
router.use(auth, authorize('ADMIN', 'SUPER_ADMIN'));

router.post('/', validate(createSalaryConfigSchema), createSalaryConfig);
router.get('/current/:employeeId', getCurrentSalaryConfig);
router.get('/by-date/:employeeId', getSalaryForDate);
router.get('/future/:employeeId', getFutureSalaryConfigs);
router.get('/overview/:employeeId', getSalaryConfigOverview);
router.get('/history/:employeeId', getSalaryHistory);
router.get('/all', getAllSalaryConfigs);
router.patch('/:id/toggle', toggleSalaryConfig);

export default router;
