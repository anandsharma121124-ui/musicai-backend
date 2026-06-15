import Playlist from '../models/Playlist.js';
import Song from '../models/Song.js';
import { sendSuccess, sendError } from '../utils/responseUtils.js';
import { paginate } from '../utils/helpers.js';

// Create playlist
export const createPlaylist = async (req, res) => {
  try {
    const { name, description, isPublic } = req.body;
    const userId = req.user.id;

    if (!name) {
      return sendError(res, 'Playlist name is required', 400);
    }

    const playlist = new Playlist({
      name,
      description,
      isPublic: isPublic || false,
      owner: userId,
    });

    await playlist.save();
    await playlist.populate('owner', 'username avatar');

    sendSuccess(res, playlist, 'Playlist created successfully', 201);
  } catch (error) {
    sendError(res, error.message || 'Failed to create playlist', 500);
  }
};

// Get user's playlists
export const getUserPlaylists = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    const { skip } = paginate(page, limit);

    const playlists = await Playlist.find({ owner: userId })
      .populate('owner', 'username avatar')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Playlist.countDocuments({ owner: userId });

    sendSuccess(
      res,
      {
        playlists,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
      'Playlists fetched successfully'
    );
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch playlists', 500);
  }
};

// Get playlist by ID
export const getPlaylistById = async (req, res) => {
  try {
    const { id } = req.params;

    const playlist = await Playlist.findById(id)
      .populate('owner', 'username avatar')
      .populate({
        path: 'songs',
        populate: [
          { path: 'artist', select: 'name image' },
          { path: 'album', select: 'title cover' },
        ],
      });

    if (!playlist) {
      return sendError(res, 'Playlist not found', 404);
    }

    sendSuccess(res, playlist, 'Playlist fetched successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch playlist', 500);
  }
};

// Add song to playlist
export const addSongToPlaylist = async (req, res) => {
  try {
    const { playlistId, songId } = req.params;
    const userId = req.user.id;

    const playlist = await Playlist.findById(playlistId);
    if (!playlist) {
      return sendError(res, 'Playlist not found', 404);
    }

    // Check if user owns the playlist
    if (playlist.owner.toString() !== userId) {
      return sendError(res, 'You can only edit your own playlists', 403);
    }

    const song = await Song.findById(songId);
    if (!song) {
      return sendError(res, 'Song not found', 404);
    }

    // Check if song already exists in playlist
    if (playlist.songs.includes(songId)) {
      return sendError(res, 'Song already exists in playlist', 400);
    }

    playlist.songs.push(songId);
    await playlist.save();
    await playlist.populate({
      path: 'songs',
      populate: [
        { path: 'artist', select: 'name image' },
        { path: 'album', select: 'title cover' },
      ],
    });

    sendSuccess(res, playlist, 'Song added to playlist');
  } catch (error) {
    sendError(res, error.message || 'Failed to add song to playlist', 500);
  }
};

// Remove song from playlist
export const removeSongFromPlaylist = async (req, res) => {
  try {
    const { playlistId, songId } = req.params;
    const userId = req.user.id;

    const playlist = await Playlist.findById(playlistId);
    if (!playlist) {
      return sendError(res, 'Playlist not found', 404);
    }

    if (playlist.owner.toString() !== userId) {
      return sendError(res, 'You can only edit your own playlists', 403);
    }

    playlist.songs = playlist.songs.filter((id) => id.toString() !== songId);
    await playlist.save();
    await playlist.populate({
      path: 'songs',
      populate: [
        { path: 'artist', select: 'name image' },
        { path: 'album', select: 'title cover' },
      ],
    });

    sendSuccess(res, playlist, 'Song removed from playlist');
  } catch (error) {
    sendError(res, error.message || 'Failed to remove song from playlist', 500);
  }
};

// Delete playlist
export const deletePlaylist = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const playlist = await Playlist.findById(id);
    if (!playlist) {
      return sendError(res, 'Playlist not found', 404);
    }

    if (playlist.owner.toString() !== userId) {
      return sendError(res, 'You can only delete your own playlists', 403);
    }

    await Playlist.deleteOne({ _id: id });

    sendSuccess(res, null, 'Playlist deleted successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to delete playlist', 500);
  }
};

// Update playlist
export const updatePlaylist = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, isPublic, cover } = req.body;
    const userId = req.user.id;

    const playlist = await Playlist.findById(id);
    if (!playlist) {
      return sendError(res, 'Playlist not found', 404);
    }

    if (playlist.owner.toString() !== userId) {
      return sendError(res, 'You can only edit your own playlists', 403);
    }

    if (name) playlist.name = name;
    if (description) playlist.description = description;
    if (isPublic !== undefined) playlist.isPublic = isPublic;
    if (cover) playlist.cover = cover;

    await playlist.save();

    sendSuccess(res, playlist, 'Playlist updated successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to update playlist', 500);
  }
};

// Follow/Unfollow playlist
export const toggleFollowPlaylist = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const playlist = await Playlist.findById(id);
    if (!playlist) {
      return sendError(res, 'Playlist not found', 404);
    }

    const isFollowing = playlist.followers.includes(userId);

    if (isFollowing) {
      playlist.followers = playlist.followers.filter((id) => id.toString() !== userId);
    } else {
      playlist.followers.push(userId);
    }

    await playlist.save();

    sendSuccess(res, playlist, 'Follow status updated');
  } catch (error) {
    sendError(res, error.message || 'Failed to toggle follow', 500);
  }
};
