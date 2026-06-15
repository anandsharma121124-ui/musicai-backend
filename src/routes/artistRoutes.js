import express from 'express';
import {
  getAllArtists,
  getArtistById,
  toggleFollowArtist,
  getTrendingArtists,
  getArtistSongs,
} from '../controllers/artistController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getAllArtists);
router.get('/trending', getTrendingArtists);
router.get('/:id', getArtistById);
router.get('/:id/songs', getArtistSongs);

// Protected routes
router.post('/:artistId/follow', authenticate, toggleFollowArtist);

export default router;
