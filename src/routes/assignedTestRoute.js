import express from 'express';
import { auth, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import {
  createAssignedTestSchema,
  updateAssignedTestSchema,
} from '../validations/assignedTestValidation.js';
import {
  createAssignedTest,
  updateAssignedTest,
  deleteAssignedTest,
  getAllAssignedTests,
  getAssignedTestById,
  getTestResultsForAdmin,
  getSubmissionDetailForAdmin,
  releaseResult,
} from '../controllers/assignedTestController.js';

const router = express.Router();

router.use(auth);

router.get('/', getAllAssignedTests);
router.get('/:id/results', getTestResultsForAdmin);
router.get('/:testId/submissions/:submissionId', getSubmissionDetailForAdmin);
router.get('/:id', getAssignedTestById);

router.post(
  '/',
  authorize('ADMIN', 'SUPER_ADMIN'),
  validate(createAssignedTestSchema),
  createAssignedTest
);

router.put(
  '/:id',
  authorize('ADMIN', 'SUPER_ADMIN'),
  validate(updateAssignedTestSchema),
  updateAssignedTest
);

router.delete(
  '/:id',
  authorize('ADMIN', 'SUPER_ADMIN'),
  deleteAssignedTest
);

router.post(
  '/:id/release-result',
  authorize('ADMIN', 'SUPER_ADMIN'),
  releaseResult
);

export default router;
