import Song from '../models/Song.js';
import Artist from '../models/Artist.js';
import Album from '../models/Album.js';
import ListeningHistory from '../models/ListeningHistory.js';
import Likes from '../models/Likes.js';
import { sendSuccess, sendError } from '../utils/responseUtils.js';
import { paginate } from '../utils/helpers.js';

// Get all songs with pagination
export const getAllSongs = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { skip } = paginate(page, limit);

    const songs = await Song.find()
      .populate('artist', 'name image')
      .populate('album', 'title cover')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Song.countDocuments();

    sendSuccess(
      res,
      {
        songs,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
      'Songs fetched successfully'
    );
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch songs', 500);
  }
};

// Get song by ID
export const getSongById = async (req, res) => {
  try {
    const { id } = req.params;

    const song = await Song.findByIdAndUpdate(
      id,
      { $inc: { playCount: 1 } },
      { new: true }
    )
      .populate('artist', 'name image bio')
      .populate('album', 'title cover releaseDate');

    if (!song) {
      return sendError(res, 'Song not found', 404);
    }

    // Log listening history
    if (req.user) {
      await ListeningHistory.create({
        user: req.user.id,
        song: id,
        artist: song.artist._id,
        album: song.album?._id,
      });
    }

    sendSuccess(res, song, 'Song fetched successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch song', 500);
  }
};

// Like/Unlike song
export const toggleLikeSong = async (req, res) => {
  try {
    const { songId } = req.params;
    const userId = req.user.id;

    const song = await Song.findById(songId);
    if (!song) {
      return sendError(res, 'Song not found', 404);
    }

    const likeExists = await Likes.findOne({
      user: userId,
      song: songId,
    });

    if (likeExists) {
      await Likes.deleteOne({ _id: likeExists._id });
      song.likedBy = song.likedBy.filter((id) => id.toString() !== userId);
    } else {
      await Likes.create({
        user: userId,
        song: songId,
      });
      song.likedBy.push(userId);
    }

    await song.save();

    sendSuccess(res, song, 'Like status updated');
  } catch (error) {
    sendError(res, error.message || 'Failed to toggle like', 500);
  }
};

// Get trending songs
export const getTrendingSongs = async (req, res) => {
  try {
    const { limit = 20 } = req.query;

    const songs = await Song.find()
      .populate('artist', 'name image')
      .populate('album', 'title cover')
      .sort({ playCount: -1 })
      .limit(parseInt(limit));

    sendSuccess(res, songs, 'Trending songs fetched successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch trending songs', 500);
  }
};

// Get liked songs for user
export const getUserLikedSongs = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    const { skip } = paginate(page, limit);

    const likes = await Likes.find({ user: userId, song: { $exists: true } })
      .populate({
        path: 'song',
        populate: [
          { path: 'artist', select: 'name image' },
          { path: 'album', select: 'title cover' },
        ],
      })
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ likedAt: -1 });

    const total = await Likes.countDocuments({ user: userId, song: { $exists: true } });

    sendSuccess(
      res,
      {
        songs: likes.map((l) => l.song),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
      'Liked songs fetched successfully'
    );
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch liked songs', 500);
  }
};
