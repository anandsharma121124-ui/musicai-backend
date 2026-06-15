import ListeningHistory from '../models/ListeningHistory.js';
import Song from '../models/Song.js';
import Artist from '../models/Artist.js';
import Likes from '../models/Likes.js';
import { sendSuccess, sendError } from '../utils/responseUtils.js';

// Get AI recommendations based on user behavior
export const getRecommendationsForUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 20 } = req.query;

    // Get user's listening history
    const listeningHistory = await ListeningHistory.find({ user: userId })
      .populate('song')
      .sort({ playedAt: -1 })
      .limit(50);

    if (listeningHistory.length === 0) {
      // Return trending songs for new users
      const trendingSongs = await Song.find()
        .sort({ playCount: -1 })
        .limit(parseInt(limit))
        .populate('artist', 'name image')
        .populate('album', 'title cover');

      return sendSuccess(res, trendingSongs, 'Trending recommendations for new users');
    }

    // Extract genres and artists from listening history
    const genres = new Set();
    const artistIds = new Set();

    listeningHistory.forEach((history) => {
      if (history.song?.genre) {
        history.song.genre.forEach((g) => genres.add(g));
      }
      if (history.song?.artist) {
        artistIds.add(history.song.artist._id.toString());
      }
    });

    // Get liked songs
    const likedSongs = await Likes.find({
      user: userId,
      song: { $exists: true },
    }).populate('song');

    likedSongs.forEach((like) => {
      if (like.song?.genre) {
        like.song.genre.forEach((g) => genres.add(g));
      }
      if (like.song?.artist) {
        artistIds.add(like.song.artist._id.toString());
      }
    });

    const genresArray = Array.from(genres);
    const artistIdsArray = Array.from(artistIds);

    // Build recommendation query
    const playedSongIds = listeningHistory.map((h) => h.song._id);

    const recommendations = await Song.find({
      _id: { $nin: playedSongIds },
      $or: [{ genre: { $in: genresArray } }, { artist: { $in: artistIdsArray } }],
    })
      .populate('artist', 'name image')
      .populate('album', 'title cover')
      .sort({ playCount: -1 })
      .limit(parseInt(limit));

    sendSuccess(res, recommendations, 'Personalized recommendations generated');
  } catch (error) {
    console.error('Recommendation error:', error);
    sendError(res, error.message || 'Failed to generate recommendations', 500);
  }
};

// Get "Because You Liked This" recommendations
export const getRecommendationsBecauseYouLiked = async (req, res) => {
  try {
    const { songId } = req.params;
    const { limit = 20 } = req.query;

    const baseSong = await Song.findById(songId).populate('artist');

    if (!baseSong) {
      return sendError(res, 'Song not found', 404);
    }

    // Find similar songs by genre or artist
    const similarSongs = await Song.find({
      _id: { $ne: songId },
      $or: [
        { genre: { $in: baseSong.genre } },
        { artist: baseSong.artist._id },
      ],
    })
      .populate('artist', 'name image')
      .populate('album', 'title cover')
      .sort({ playCount: -1 })
      .limit(parseInt(limit));

    sendSuccess(res, similarSongs, 'Similar songs recommendations');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch recommendations', 500);
  }
};

// Get similar artists recommendations
export const getSimilarArtistRecommendations = async (req, res) => {
  try {
    const { artistId } = req.params;
    const { limit = 20 } = req.query;

    const baseArtist = await Artist.findById(artistId);

    if (!baseArtist) {
      return sendError(res, 'Artist not found', 404);
    }

    // Find artists with similar genres
    const similarArtists = await Artist.find({
      _id: { $ne: artistId },
      genre: { $in: baseArtist.genre },
    })
      .sort({ followerCount: -1 })
      .limit(parseInt(limit));

    sendSuccess(res, similarArtists, 'Similar artists recommendations');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch artist recommendations', 500);
  }
};

// Get discover new music recommendations
export const getDiscoverNewMusic = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 20 } = req.query;

    // Get user's favorite genres
    const User = require('../models/User.js').default;
    const user = await User.findById(userId);

    let query = {};
    if (user?.favoriteGenres && user.favoriteGenres.length > 0) {
      query.genre = { $in: user.favoriteGenres };
    }

    // Get recently added songs not in user's history
    const playedSongIds = await ListeningHistory.find({ user: userId }).distinct('song');

    const newSongs = await Song.find({
      ...query,
      _id: { $nin: playedSongIds },
    })
      .populate('artist', 'name image')
      .populate('album', 'title cover')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    sendSuccess(res, newSongs, 'New music to discover');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch discover recommendations', 500);
  }
};

// Get trending recommendations
export const getTrendingRecommendations = async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const trending = await Song.find()
      .populate('artist', 'name image')
      .populate('album', 'title cover')
      .sort({ playCount: -1 })
      .limit(parseInt(limit));

    sendSuccess(res, trending, 'Trending recommendations');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch trending', 500);
  }
};
