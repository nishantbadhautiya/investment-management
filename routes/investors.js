import express from 'express';
import { 
  getAllInvestors, 
  getInvestorById, 
  createInvestor, 
  updateInvestor, 
  deleteInvestor, 
  getInvestorStats, 
  searchInvestors,
  creditAmount,
  debitAmount,
  getInvestorTransactions
} from '../controllers/investorController.js';
import { validateInvestor, validateInvestorUpdate, validateId, validateSearchQuery, validateCreditAmount } from '../middleware/validation.js';

const router = express.Router();

// Get all investors
router.get('/', validateSearchQuery, getAllInvestors);

// Get investor statistics
router.get('/stats', getInvestorStats);

// Search investors (must come before /:id route)
router.get('/search', validateSearchQuery, searchInvestors);

// Create new investor
router.post('/', validateInvestor, createInvestor);

// Get single investor (must come after static routes)
router.get('/:id', validateId, getInvestorById);

// Update investor
router.put('/:id', validateId, validateInvestorUpdate, updateInvestor);

// Credit amount to investor
router.post('/:id/credit', validateId, validateCreditAmount, creditAmount);

// Debit amount from investor
router.post('/:id/debit', validateId, validateCreditAmount, debitAmount);

// Get investor transaction history
router.get('/:id/transactions', validateId, getInvestorTransactions);

// Delete investor
router.delete('/:id', validateId, deleteInvestor);

export default router; 