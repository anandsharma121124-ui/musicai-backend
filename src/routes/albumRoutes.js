import express from 'express';
import {
  getAllAlbums,
  getAlbumById,
  toggleLikeAlbum,
  getUserLikedAlbums,
} from '../controllers/albumController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getAllAlbums);
router.get('/:id', getAlbumById);

// Protected routes
router.post('/:albumId/like', authenticate, toggleLikeAlbum);
router.get('/user/liked', authenticate, getUserLikedAlbums);

export default router;
