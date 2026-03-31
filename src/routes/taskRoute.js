import express from 'express';
import * as taskController from '../controllers/taskController.js';
import { auth, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { createTaskSchema, updateTaskSchema } from '../validations/taskValidation.js';

const router = express.Router();

router.use(auth); // All routes require auth

// Employee & Admin routes (Scoped behavior in service layer)
router.get('/', taskController.getTasks);
router.get('/:id', taskController.getTaskById);
router.patch('/:id/complete', taskController.completeTask);

// Admin / SuperAdmin only routes
router.use(authorize('ADMIN', 'SUPER_ADMIN'));

router.post(
    '/',
    validate(createTaskSchema),
    taskController.createTask
);

router.put(
    '/:id',
    validate(updateTaskSchema),
    taskController.updateTask
);

router.delete(
    '/:id',
    taskController.deleteTask
);

router.patch(
    '/:id/archive',
    taskController.archiveTask
);

export default router;
