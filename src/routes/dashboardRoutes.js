import express from 'express';
import {
  getDashboardData,
  getListeningHistory,
  getTopSongs,
  getFavoriteGenres,
} from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected routes
router.get('/data', authenticate, getDashboardData);
router.get('/history', authenticate, getListeningHistory);
router.get('/top-songs', authenticate, getTopSongs);
router.get('/favorite-genres', authenticate, getFavoriteGenres);

export default router;
