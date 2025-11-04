import express from 'express';
import { 
  getAllPlans, 
  getPlanById, 
  createPlan, 
  updatePlan, 
  deletePlan, 
  togglePlanStatus 
} from '../controllers/investmentPlanController.js';
import { validateInvestmentPlan, validateId, validateSearchQuery } from '../middleware/validation.js';

const router = express.Router();

// Get all investment plans
router.get('/', validateSearchQuery, getAllPlans);

// Get single investment plan
router.get('/:id', validateId, getPlanById);

// Create new investment plan
router.post('/', validateInvestmentPlan, createPlan);

// Update investment plan
router.put('/:id', validateId, validateInvestmentPlan, updatePlan);

// Delete investment plan
router.delete('/:id', validateId, deletePlan);

// Toggle plan status
router.patch('/:id/toggle-status', validateId, togglePlanStatus);

export default router; 