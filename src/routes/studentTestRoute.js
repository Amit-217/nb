import express from 'express';
import { auth, authorize } from '../middleware/authMiddleware.js';
import {
  getMyTestsController,
  getTestForTakingController,
  startTestController,
  submitTestController,
  getTestResultController,
} from '../controllers/studentTestController.js';

const router = express.Router();

router.use(auth, authorize('STUDENT'));

router.get('/tests', getMyTestsController);
router.get('/tests/:id', getTestForTakingController);
router.post('/tests/:id/start', startTestController);
router.post('/tests/:id/submit', submitTestController);
router.get('/tests/:id/result', getTestResultController);

export default router;
