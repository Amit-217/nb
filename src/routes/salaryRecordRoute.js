import express from 'express';
import { validate } from '../middleware/validate.js';
import { auth, authorize } from '../middleware/authMiddleware.js';
import {
    generateSalarySchema
} from '../validations/salaryRecordValidation.js';
import {
    generateSalary,
    getEmployeeSalaryRecord,
    getAllSalaryRecordsForMonth,
    bulkPaySalary
} from '../controllers/salaryRecordController.js';

const router = express.Router();

// All routes require authentication and ADMIN/SUPER_ADMIN roles
router.use(auth, authorize('ADMIN', 'SUPER_ADMIN'));

router.post('/generate', validate(generateSalarySchema), generateSalary);
router.post('/bulk-pay', bulkPaySalary);
router.get('/:employeeId', getEmployeeSalaryRecord);
router.get('/', getAllSalaryRecordsForMonth);

export default router;
