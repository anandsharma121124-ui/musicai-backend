import Album from '../models/Album.js';
import Likes from '../models/Likes.js';
import { sendSuccess, sendError } from '../utils/responseUtils.js';
import { paginate } from '../utils/helpers.js';

// Get all albums
export const getAllAlbums = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { skip } = paginate(page, limit);

    const albums = await Album.find()
      .populate('artist', 'name image')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ releaseDate: -1 });

    const total = await Album.countDocuments();

    sendSuccess(
      res,
      {
        albums,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
      'Albums fetched successfully'
    );
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch albums', 500);
  }
};

// Get album by ID
export const getAlbumById = async (req, res) => {
  try {
    const { id } = req.params;

    const album = await Album.findById(id)
      .populate('artist', 'name image bio')
      .populate({
        path: 'songs',
        select: 'title duration audioUrl coverUrl',
      });

    if (!album) {
      return sendError(res, 'Album not found', 404);
    }

    sendSuccess(res, album, 'Album fetched successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch album', 500);
  }
};

// Like/Unlike album
export const toggleLikeAlbum = async (req, res) => {
  try {
    const { albumId } = req.params;
    const userId = req.user.id;

    const album = await Album.findById(albumId);
    if (!album) {
      return sendError(res, 'Album not found', 404);
    }

    const likeExists = await Likes.findOne({
      user: userId,
      album: albumId,
    });

    if (likeExists) {
      await Likes.deleteOne({ _id: likeExists._id });
      album.followers = album.followers.filter((id) => id.toString() !== userId);
    } else {
      await Likes.create({
        user: userId,
        album: albumId,
      });
      album.followers.push(userId);
    }

    await album.save();

    sendSuccess(res, album, 'Like status updated');
  } catch (error) {
    sendError(res, error.message || 'Failed to toggle like', 500);
  }
};

// Get user's liked albums
export const getUserLikedAlbums = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    const { skip } = paginate(page, limit);

    const likes = await Likes.find({ user: userId, album: { $exists: true } })
      .populate({
        path: 'album',
        populate: { path: 'artist', select: 'name image' },
      })
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ likedAt: -1 });

    const total = await Likes.countDocuments({ user: userId, album: { $exists: true } });

    sendSuccess(
      res,
      {
        albums: likes.map((l) => l.album),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
      'Liked albums fetched successfully'
    );
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch liked albums', 500);
  }
};
