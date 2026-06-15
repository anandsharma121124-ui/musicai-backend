import express from 'express';
import {
  getRecommendationsForUser,
  getRecommendationsBecauseYouLiked,
  getSimilarArtistRecommendations,
  getDiscoverNewMusic,
  getTrendingRecommendations,
} from '../controllers/recommendationController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected routes
router.get('/for-you', authenticate, getRecommendationsForUser);
router.get('/because-you-liked/:songId', authenticate, getRecommendationsBecauseYouLiked);
router.get('/similar-artists/:artistId', authenticate, getSimilarArtistRecommendations);
router.get('/discover', authenticate, getDiscoverNewMusic);
router.get('/trending', getTrendingRecommendations);

export default router;
