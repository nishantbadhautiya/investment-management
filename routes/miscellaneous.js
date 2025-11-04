import express from 'express';
import { updateInvestorMisc, getInvestorROI } from '../controllers/investorController.js';
import { verifyInvestorToken } from '../middleware/auth.js';

const router = express.Router();

// PATCH /api/investor/:id/miscellaneous
router.patch('/investor/:id/miscellaneous', verifyInvestorToken, updateInvestorMisc);
router.get('/investor/:id/roi', verifyInvestorToken, getInvestorROI);

export default router; 