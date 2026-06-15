import express from 'express';
import { getUserProfile, updateUserProfile, deleteUserAccount } from '../controllers/userController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/:id', getUserProfile);

// Protected routes
router.put('/profile', authenticate, updateUserProfile);
router.delete('/account', authenticate, deleteUserAccount);

export default router;
