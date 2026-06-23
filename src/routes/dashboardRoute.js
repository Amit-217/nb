import express from 'express';
import { getDashboardStats, getRecentReports } from '../controllers/dashboardController.js';
// (Add middleware here for role-based protection if needed)
const router = express.Router();

router.get('/stats', getDashboardStats);
router.get('/recent-reports', getRecentReports);

export default router;
