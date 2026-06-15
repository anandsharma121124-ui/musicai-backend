import express from 'express';
import {
  createPlaylist,
  getUserPlaylists,
  getPlaylistById,
  addSongToPlaylist,
  removeSongFromPlaylist,
  deletePlaylist,
  updatePlaylist,
  toggleFollowPlaylist,
} from '../controllers/playlistController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protected routes
router.post('/', authenticate, createPlaylist);
router.get('/user', authenticate, getUserPlaylists);
router.get('/:id', authenticate, getPlaylistById);
router.post('/:playlistId/songs/:songId', authenticate, addSongToPlaylist);
router.delete('/:playlistId/songs/:songId', authenticate, removeSongFromPlaylist);
router.delete('/:id', authenticate, deletePlaylist);
router.put('/:id', authenticate, updatePlaylist);
router.post('/:id/follow', authenticate, toggleFollowPlaylist);

export default router;
