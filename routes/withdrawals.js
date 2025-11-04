import express from 'express';
import { 
  createWithdrawalRequest,
  getInvestorWithdrawals,
  getWithdrawalById
} from '../controllers/withdrawalController.js';
import { 
  getPendingWithdrawals,
  approveWithdrawal,
  rejectWithdrawal,
  getAllWithdrawals
} from '../controllers/withdrawalController.js';
import { verifyInvestorToken, verifyToken, requireAdmin } from '../middleware/auth.js';
import { 
  validateWithdrawalRequest, 
  validateApprovalRequest, 
  validateRejectionRequest 
} from '../middleware/validation.js';

const router = express.Router();

// Investor routes (investor authentication required)
router.post('/', verifyInvestorToken, validateWithdrawalRequest, createWithdrawalRequest);
router.get('/my-withdrawals', verifyInvestorToken, getInvestorWithdrawals);
router.get('/my-withdrawals/:withdrawalId', verifyInvestorToken, getWithdrawalById);

// Admin routes (admin authentication required)
router.get('/pending', verifyToken, requireAdmin, getPendingWithdrawals);
router.get('/', verifyToken, requireAdmin, getAllWithdrawals);
router.patch('/:withdrawalId/approve', verifyToken, requireAdmin, validateApprovalRequest, approveWithdrawal);
router.patch('/:withdrawalId/reject', verifyToken, requireAdmin, validateRejectionRequest, rejectWithdrawal);

export default router; 