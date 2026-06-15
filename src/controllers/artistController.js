import Artist from '../models/Artist.js';
import Likes from '../models/Likes.js';
import { sendSuccess, sendError } from '../utils/responseUtils.js';
import { paginate } from '../utils/helpers.js';

// Get all artists
export const getAllArtists = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { skip } = paginate(page, limit);

    const artists = await Artist.find()
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ followerCount: -1 });

    const total = await Artist.countDocuments();

    sendSuccess(
      res,
      {
        artists,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
      'Artists fetched successfully'
    );
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch artists', 500);
  }
};

// Get artist by ID
export const getArtistById = async (req, res) => {
  try {
    const { id } = req.params;

    const artist = await Artist.findById(id).populate('followers', 'username avatar');

    if (!artist) {
      return sendError(res, 'Artist not found', 404);
    }

    sendSuccess(res, artist, 'Artist fetched successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch artist', 500);
  }
};

// Follow/Unfollow artist
export const toggleFollowArtist = async (req, res) => {
  try {
    const { artistId } = req.params;
    const userId = req.user.id;

    const artist = await Artist.findById(artistId);
    if (!artist) {
      return sendError(res, 'Artist not found', 404);
    }

    const likeExists = await Likes.findOne({
      user: userId,
      artist: artistId,
    });

    if (likeExists) {
      await Likes.deleteOne({ _id: likeExists._id });
      artist.followers = artist.followers.filter((id) => id.toString() !== userId);
      artist.followerCount = Math.max(0, artist.followerCount - 1);
    } else {
      await Likes.create({
        user: userId,
        artist: artistId,
      });
      artist.followers.push(userId);
      artist.followerCount += 1;
    }

    await artist.save();

    sendSuccess(res, artist, 'Follow status updated');
  } catch (error) {
    sendError(res, error.message || 'Failed to toggle follow', 500);
  }
};

// Get trending artists
export const getTrendingArtists = async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const artists = await Artist.find()
      .sort({ followerCount: -1 })
      .limit(parseInt(limit));

    sendSuccess(res, artists, 'Trending artists fetched successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch trending artists', 500);
  }
};

// Get artist songs
export const getArtistSongs = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const { skip } = paginate(page, limit);

    const artist = await Artist.findById(id);
    if (!artist) {
      return sendError(res, 'Artist not found', 404);
    }

    const Song = require('../models/Song.js').default;
    const songs = await Song.find({ artist: id })
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Song.countDocuments({ artist: id });

    sendSuccess(
      res,
      {
        artist,
        songs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
      'Artist songs fetched successfully'
    );
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch artist songs', 500);
  }
};
