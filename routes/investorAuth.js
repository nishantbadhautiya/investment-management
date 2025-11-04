import express from 'express';
import { 
  investorSignup, 
  investorLogin, 
  getInvestorProfile, 
  updateInvestorProfile,
  getInvestorDashboard,
  getInvestmentPlans
} from '../controllers/investorAuthController.js';
import { verifyInvestorToken } from '../middleware/auth.js';
import { 
  validateInvestorSignup, 
  validateInvestorLogin 
} from '../middleware/validation.js';

const router = express.Router();

// Public routes (no authentication required)
router.post('/signup', validateInvestorSignup, investorSignup);
router.post('/login', validateInvestorLogin, investorLogin);

// Protected routes (investor authentication required)
router.get('/profile', verifyInvestorToken, getInvestorProfile);
router.put('/profile', verifyInvestorToken, updateInvestorProfile);
router.get('/dashboard', verifyInvestorToken, getInvestorDashboard);
router.get('/investment-plans', verifyInvestorToken, getInvestmentPlans);


export default router; 