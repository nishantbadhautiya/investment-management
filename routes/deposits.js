import express from 'express';
import { 
  createDepositRequest,
  getInvestorDeposits,
  getDepositById
} from '../controllers/depositController.js';
import { 
  getPendingDeposits,
  approveDeposit,
  rejectDeposit,
  getAllDeposits
} from '../controllers/depositController.js';
import { verifyInvestorToken, verifyToken, requireAdmin } from '../middleware/auth.js';
import { 
  validateDepositRequest, 
  validateApprovalRequest, 
  validateRejectionRequest 
} from '../middleware/validation.js';

const router = express.Router();

// Investor routes (investor authentication required)
router.post('/', verifyInvestorToken, validateDepositRequest, createDepositRequest);
router.get('/my-deposits', verifyInvestorToken, getInvestorDeposits);
router.get('/my-deposits/:depositId', verifyInvestorToken, getDepositById);

// Admin routes (admin authentication required)
router.get('/pending', verifyToken, requireAdmin, getPendingDeposits);
router.get('/', verifyToken, requireAdmin, getAllDeposits);
router.patch('/:depositId/approve', verifyToken, requireAdmin, validateApprovalRequest, approveDeposit);
router.patch('/:depositId/reject', verifyToken, requireAdmin, validateRejectionRequest, rejectDeposit);

export default router; 