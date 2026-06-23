import express from 'express';
import { validate } from '../middleware/validate.js';
import { auth, authorize } from '../middleware/authMiddleware.js';
import {
    createOvertimeSchema,
    updateOvertimeSchema
} from '../validations/overtimeValidation.js';
import {
    markOvertime,
    updateOvertime,
    getOvertimeByDate,
    getEmployeeMonthlyOvertime,
    approveOvertime,
    getAllOvertimeForMonth
} from '../controllers/overtimeController.js';

const router = express.Router();

// All routes require authentication and ADMIN/SUPER_ADMIN roles
router.use(auth, authorize('ADMIN', 'SUPER_ADMIN', 'SUPERVISOR'));

router.post('/', validate(createOvertimeSchema), markOvertime);
router.put('/:id', validate(updateOvertimeSchema), updateOvertime);
router.patch('/:id/approve', approveOvertime);
router.get('/', getOvertimeByDate);
router.get('/month/all', getAllOvertimeForMonth);
router.get('/employee/:employeeId', getEmployeeMonthlyOvertime);

export default router;
