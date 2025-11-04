import express from 'express';
import { 
  register, 
  login, 
  getProfile, 
  updateProfile, 
  deleteAccount,
  getAllUsers,
  updateUserStatus,
  deleteUser
} from '../controllers/authController.js';
import { 
  validateUserRegistration, 
  validateUserLogin, 
  validateProfileUpdate,
  validateUserStatusUpdate
} from '../middleware/validation.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public routes (no authentication required)
router.post('/register', validateUserRegistration, register);
router.post('/login', validateUserLogin, login);

// Protected routes (authentication required)
router.get('/profile', verifyToken, getProfile);
router.put('/profile', verifyToken, validateProfileUpdate, updateProfile);
router.delete('/account', verifyToken, deleteAccount);

// Admin routes (admin role required)
router.get('/users', verifyToken, requireAdmin, getAllUsers);
router.patch('/users/:userId', verifyToken, requireAdmin, validateUserStatusUpdate, updateUserStatus);
router.delete('/users/:userId', verifyToken, requireAdmin, deleteUser);

export default router; 