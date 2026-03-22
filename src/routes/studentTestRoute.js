import express from 'express';
import * as studentTestController from '../controllers/studentTestController.js';
import { auth } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';
import { submitTestSchema } from '../validations/testValidation.js';

const router = express.Router();

router.use(auth);

// GET /api/tests/available → Get list of tests
router.get('/available', studentTestController.getAvailableTests);

// GET /api/tests/:id/start?studentId=xxx  → Start the test, get questions
router.get('/:id/start', studentTestController.startTest);

// POST /api/tests/:id/submit  → Submit answers, get score + result
router.post('/:id/submit', validate(submitTestSchema), studentTestController.submitTest);

export default router;
