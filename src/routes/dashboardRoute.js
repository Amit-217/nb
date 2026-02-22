import express from 'express';
import { getDashboardStats } from '../controllers/dashboardController.js';
// (Add middleware here for role-based protection if needed)
const router = express.Router();

router.get('/stats', getDashboardStats);

export default router;
