import express from 'express';
import { getDashboardStats, getRecentInvestments } from '../controllers/dashboardController.js';
import { validateSearchQuery } from '../middleware/validation.js';

const router = express.Router();

// Get dashboard statistics
router.get('/stats', getDashboardStats);

// Get recent investments
router.get('/recent-investments', validateSearchQuery, getRecentInvestments);



export default router; 