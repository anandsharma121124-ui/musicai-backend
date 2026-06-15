import express from 'express';
import {
  getAllUsers,
  uploadSong,
  uploadArtistImage,
  uploadAlbumCover,
  createArtist,
  createAlbum,
  deleteSong,
  getAdminAnalytics,
} from '../controllers/adminController.js';
import { authenticate, isAdmin } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Admin protected routes
router.get('/users', authenticate, isAdmin, getAllUsers);
router.post('/songs', authenticate, isAdmin, upload.single('audio'), uploadSong);
router.post('/artists', authenticate, isAdmin, createArtist);
router.post('/artists/:id/image', authenticate, isAdmin, upload.single('image'), uploadArtistImage);
router.post('/albums', authenticate, isAdmin, createAlbum);
router.post('/albums/:id/cover', authenticate, isAdmin, upload.single('cover'), uploadAlbumCover);
router.delete('/songs/:id', authenticate, isAdmin, deleteSong);
router.get('/analytics', authenticate, isAdmin, getAdminAnalytics);

export default router;
