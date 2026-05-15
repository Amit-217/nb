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
    getAllSalaryRecordsForEmployee,
    bulkPaySalary,
    deleteSalaryRecord,
    updateSalaryRecordStatus,
    previewSalary
} from '../controllers/salaryRecordController.js';

const router = express.Router();

// All routes require authentication and ADMIN/SUPER_ADMIN roles
router.use(auth, authorize('ADMIN', 'SUPER_ADMIN'));

router.get('/ping', (req, res) => res.send('Pong'));
router.delete('/remove/:id', deleteSalaryRecord);
router.patch('/:id/status', updateSalaryRecordStatus);
router.post('/generate', validate(generateSalarySchema), generateSalary);
router.post('/bulk-pay', bulkPaySalary);
router.get('/preview/:employeeId', previewSalary);
router.get('/history/:employeeId', getAllSalaryRecordsForEmployee);
router.get('/:employeeId', getEmployeeSalaryRecord);
router.get('/', getAllSalaryRecordsForMonth);

export default router;
