import express from 'express';
import { validate } from '../middleware/validate.js';
import { auth, authorize } from '../middleware/authMiddleware.js';
import {
    markAttendanceSchema,
    bulkMarkAttendanceSchema,
    updateAttendanceSchema
} from '../validations/officeAttendanceValidation.js';
import {
    markAttendance,
    bulkMarkAttendance,
    updateAttendance,
    getAttendanceByDate,
    getEmployeeMonthlyAttendance,
    getMonthlyAttendanceBulk,
    getYearlyAttendance,
    getLeaveBalance,
    exportAttendance
} from '../controllers/officeAttendanceController.js';

const router = express.Router();

// All routes require authentication and ADMIN/SUPER_ADMIN roles
router.use(auth, authorize('ADMIN', 'SUPER_ADMIN', 'SUPERVISOR'));

router.post('/', validate(markAttendanceSchema), markAttendance);
router.post('/bulk', validate(bulkMarkAttendanceSchema), bulkMarkAttendance);
router.put('/:id', validate(updateAttendanceSchema), updateAttendance);
router.get('/', getAttendanceByDate);
router.get('/month', getMonthlyAttendanceBulk);
router.get('/year', getYearlyAttendance);
router.get('/leave-balance', getLeaveBalance);
router.get('/export', exportAttendance);
router.get('/employee/:employeeId', getEmployeeMonthlyAttendance);

export default router;
