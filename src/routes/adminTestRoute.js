import express from 'express';
import * as adminTestController from '../controllers/adminTestController.js';
import { auth, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import {
    createTestSchema,
    updateTestSchema,
    addQuestionSchema,
    offlineScoreSchema
} from '../validations/testValidation.js';

const router = express.Router();

router.use(auth);
router.use(authorize('ADMIN', 'SUPER_ADMIN'));

// ── Test Management ────────────────────────────────
router.post('/', validate(createTestSchema), adminTestController.createTest);
router.get('/', adminTestController.getTests);
router.put('/:id', validate(updateTestSchema), adminTestController.updateTest);

// ── Question Management ────────────────────────────
router.post('/:id/questions', validate(addQuestionSchema), adminTestController.addQuestion);
router.get('/:id/questions', adminTestController.getQuestions);
router.get('/:id/passages', adminTestController.getPassages);
router.get('/:id/analytics', adminTestController.getFacultyAnalytics);
router.get('/:id/results', adminTestController.getTestResults);

// ── Offline Score Recording ────────────────────────
router.post('/:id/offline-score', validate(offlineScoreSchema), adminTestController.recordOfflineScore);

// ── Exam Invites ───────────────────────────────────
router.post('/:id/send-invites', adminTestController.sendExamInvites);

export default router;
