import User from '../models/User.js';
import Song from '../models/Song.js';
import Artist from '../models/Artist.js';
import Album from '../models/Album.js';
import { sendSuccess, sendError } from '../utils/responseUtils.js';
import { uploadToCloudinary } from '../utils/cloudinaryUtils.js';
import { paginate } from '../utils/helpers.js';

// Get all users (admin only)
export const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { skip } = paginate(page, limit);

    const users = await User.find()
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments();

    sendSuccess(
      res,
      {
        users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
      'Users fetched successfully'
    );
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch users', 500);
  }
};

// Upload song (admin only)
export const uploadSong = async (req, res) => {
  try {
    const { title, artistId, albumId, genre, duration, lyrics } = req.body;

    if (!title || !artistId || !req.file) {
      return sendError(res, 'Title, Artist ID, and audio file are required', 400);
    }

    // Upload audio file to Cloudinary
    let audioUrl;
    try {
      const result = await uploadToCloudinary(req.file, 'musicai/songs');
      audioUrl = result.secure_url;
    } catch (uploadError) {
      return sendError(res, 'Failed to upload audio file', 500);
    }

    // Verify artist exists
    const artist = await Artist.findById(artistId);
    if (!artist) {
      return sendError(res, 'Artist not found', 404);
    }

    const song = new Song({
      title,
      artist: artistId,
      album: albumId,
      genre: genre ? genre.split(',') : [],
      duration: parseInt(duration),
      audioUrl,
      lyrics,
    });

    await song.save();
    await song.populate('artist', 'name image');
    if (albumId) {
      await song.populate('album', 'title cover');
    }

    sendSuccess(res, song, 'Song uploaded successfully', 201);
  } catch (error) {
    sendError(res, error.message || 'Failed to upload song', 500);
  }
};

// Upload artist image (admin only)
export const uploadArtistImage = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return sendError(res, 'Image file is required', 400);
    }

    const artist = await Artist.findById(id);
    if (!artist) {
      return sendError(res, 'Artist not found', 404);
    }

    // Upload image to Cloudinary
    let imageUrl;
    try {
      const result = await uploadToCloudinary(req.file, 'musicai/artists');
      imageUrl = result.secure_url;
    } catch (uploadError) {
      return sendError(res, 'Failed to upload image', 500);
    }

    artist.image = imageUrl;
    await artist.save();

    sendSuccess(res, artist, 'Artist image uploaded successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to upload artist image', 500);
  }
};

// Upload album cover (admin only)
export const uploadAlbumCover = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.file) {
      return sendError(res, 'Cover image is required', 400);
    }

    const album = await Album.findById(id);
    if (!album) {
      return sendError(res, 'Album not found', 404);
    }

    // Upload image to Cloudinary
    let coverUrl;
    try {
      const result = await uploadToCloudinary(req.file, 'musicai/albums');
      coverUrl = result.secure_url;
    } catch (uploadError) {
      return sendError(res, 'Failed to upload cover image', 500);
    }

    album.cover = coverUrl;
    await album.save();

    sendSuccess(res, album, 'Album cover uploaded successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to upload album cover', 500);
  }
};

// Create new artist (admin only)
export const createArtist = async (req, res) => {
  try {
    const { name, bio, genre } = req.body;

    if (!name) {
      return sendError(res, 'Artist name is required', 400);
    }

    const artist = new Artist({
      name,
      bio,
      genre: genre ? genre.split(',') : [],
    });

    await artist.save();

    sendSuccess(res, artist, 'Artist created successfully', 201);
  } catch (error) {
    sendError(res, error.message || 'Failed to create artist', 500);
  }
};

// Create new album (admin only)
export const createAlbum = async (req, res) => {
  try {
    const { title, artistId, releaseDate, genre, description } = req.body;

    if (!title || !artistId) {
      return sendError(res, 'Title and Artist ID are required', 400);
    }

    const artist = await Artist.findById(artistId);
    if (!artist) {
      return sendError(res, 'Artist not found', 404);
    }

    const album = new Album({
      title,
      artist: artistId,
      releaseDate,
      genre: genre ? genre.split(',') : [],
      description,
    });

    await album.save();
    await album.populate('artist', 'name image');

    sendSuccess(res, album, 'Album created successfully', 201);
  } catch (error) {
    sendError(res, error.message || 'Failed to create album', 500);
  }
};

// Delete song (admin only)
export const deleteSong = async (req, res) => {
  try {
    const { id } = req.params;

    const song = await Song.findById(id);
    if (!song) {
      return sendError(res, 'Song not found', 404);
    }

    await Song.deleteOne({ _id: id });

    sendSuccess(res, null, 'Song deleted successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to delete song', 500);
  }
};

// Get admin analytics
export const getAdminAnalytics = async (req, res) => {
  try {
    const totalSongs = await Song.countDocuments();
    const totalArtists = await Artist.countDocuments();
    const totalAlbums = await Album.countDocuments();
    const totalUsers = await User.countDocuments();

    const mostPlayedSongs = await Song.find()
      .sort({ playCount: -1 })
      .limit(10)
      .populate('artist', 'name image');

    sendSuccess(
      res,
      {
        totalSongs,
        totalArtists,
        totalAlbums,
        totalUsers,
        mostPlayedSongs,
      },
      'Analytics fetched successfully'
    );
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch analytics', 500);
  }
};
