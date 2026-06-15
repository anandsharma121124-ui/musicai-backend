import express from 'express';
import {
  getAllSongs,
  getSongById,
  toggleLikeSong,
  getTrendingSongs,
  getUserLikedSongs,
} from '../controllers/songController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getAllSongs);
router.get('/trending', getTrendingSongs);
router.get('/:id', getSongById);

// Protected routes
router.post('/:songId/like', authenticate, toggleLikeSong);
router.get('/user/liked', authenticate, getUserLikedSongs);

export default router;
