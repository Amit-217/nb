import express from 'express';
import * as taskUpdateController from '../controllers/taskUpdateController.js';
import { auth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { createTaskUpdateSchema } from '../validations/taskUpdateValidation.js';

const router = express.Router();

// All task updates require authentication
router.use(auth);

// Employee submitting a daily update
router.post(
    '/:taskId/update',
    validate(createTaskUpdateSchema),
    taskUpdateController.submitTaskUpdate
);

// Get all daily updates for a specific task
router.get(
    '/:taskId/updates',
    taskUpdateController.getTaskUpdates
);

// Fetch all task updates done by a specific employee
router.get(
    '/employee/:employeeId',
    taskUpdateController.getEmployeeTaskUpdates
);

export default router;
