import express from 'express';
import {
  globalSearch,
  searchSongs,
  searchArtists,
  searchAlbums,
  getSearchSuggestions,
} from '../controllers/searchController.js';

const router = express.Router();

// Public routes
router.get('/', globalSearch);
router.get('/songs', searchSongs);
router.get('/artists', searchArtists);
router.get('/albums', searchAlbums);
router.get('/suggestions', getSearchSuggestions);

export default router;
