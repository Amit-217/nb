import express from 'express';
import { validate } from '../middleware/validate.js';
import { auth, authorize } from '../middleware/authMiddleware.js';
import {
    createAdvanceSchema,
    updateAdvanceSchema
} from '../validations/advanceValidation.js';
import {
    createAdvance,
    updateAdvance,
    getEmployeeMonthlyAdvances,
    getAllAdvancesForMonth,
    getAllAdvances,
    getAllAdvancesForEmployee,
    getEmployeeOutstandingAdvance
} from '../controllers/advanceController.js';

const router = express.Router();

// All routes require authentication and ADMIN/SUPER_ADMIN roles
router.use(auth, authorize('ADMIN', 'SUPER_ADMIN'));

router.post('/', validate(createAdvanceSchema), createAdvance);
router.put('/:id', validate(updateAdvanceSchema), updateAdvance);
router.get('/employee/:employeeId', getEmployeeMonthlyAdvances);
router.get('/month/all', getAllAdvancesForMonth);
router.get('/all', getAllAdvances);
router.get('/history/:employeeId', getAllAdvancesForEmployee);
router.get('/outstanding/:employeeId', getEmployeeOutstandingAdvance);

export default router;
