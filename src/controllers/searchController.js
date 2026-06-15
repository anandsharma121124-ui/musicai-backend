import Song from '../models/Song.js';
import Artist from '../models/Artist.js';
import Album from '../models/Album.js';
import { sendSuccess, sendError } from '../utils/responseUtils.js';
import { paginate } from '../utils/helpers.js';

// Global search
export const globalSearch = async (req, res) => {
  try {
    const { query, limit = 20 } = req.query;

    if (!query || query.length < 2) {
      return sendError(res, 'Search query must be at least 2 characters', 400);
    }

    const searchRegex = new RegExp(query, 'i');

    const [songs, artists, albums] = await Promise.all([
      Song.find({
        $or: [{ title: searchRegex }, { genre: searchRegex }],
      })
        .populate('artist', 'name image')
        .limit(parseInt(limit)),

      Artist.find({
        $or: [{ name: searchRegex }, { genre: searchRegex }],
      }).limit(parseInt(limit)),

      Album.find({
        $or: [{ title: searchRegex }, { genre: searchRegex }],
      })
        .populate('artist', 'name image')
        .limit(parseInt(limit)),
    ]);

    sendSuccess(
      res,
      {
        songs,
        artists,
        albums,
      },
      'Search results fetched successfully'
    );
  } catch (error) {
    sendError(res, error.message || 'Search failed', 500);
  }
};

// Search songs
export const searchSongs = async (req, res) => {
  try {
    const { query, genre, page = 1, limit = 20 } = req.query;
    const { skip } = paginate(page, limit);

    if (!query || query.length < 2) {
      return sendError(res, 'Search query must be at least 2 characters', 400);
    }

    const searchRegex = new RegExp(query, 'i');

    let filter = {
      $or: [{ title: searchRegex }, { lyrics: searchRegex }],
    };

    if (genre) {
      filter.genre = searchRegex;
    }

    const songs = await Song.find(filter)
      .populate('artist', 'name image')
      .populate('album', 'title cover')
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Song.countDocuments(filter);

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
      'Songs found'
    );
  } catch (error) {
    sendError(res, error.message || 'Search failed', 500);
  }
};

// Search artists
export const searchArtists = async (req, res) => {
  try {
    const { query, page = 1, limit = 20 } = req.query;
    const { skip } = paginate(page, limit);

    if (!query || query.length < 2) {
      return sendError(res, 'Search query must be at least 2 characters', 400);
    }

    const searchRegex = new RegExp(query, 'i');

    const artists = await Artist.find({
      $or: [{ name: searchRegex }, { bio: searchRegex }],
    })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Artist.countDocuments({
      $or: [{ name: searchRegex }, { bio: searchRegex }],
    });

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
      'Artists found'
    );
  } catch (error) {
    sendError(res, error.message || 'Search failed', 500);
  }
};

// Search albums
export const searchAlbums = async (req, res) => {
  try {
    const { query, page = 1, limit = 20 } = req.query;
    const { skip } = paginate(page, limit);

    if (!query || query.length < 2) {
      return sendError(res, 'Search query must be at least 2 characters', 400);
    }

    const searchRegex = new RegExp(query, 'i');

    const albums = await Album.find({
      $or: [{ title: searchRegex }, { description: searchRegex }],
    })
      .populate('artist', 'name image')
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Album.countDocuments({
      $or: [{ title: searchRegex }, { description: searchRegex }],
    });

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
      'Albums found'
    );
  } catch (error) {
    sendError(res, error.message || 'Search failed', 500);
  }
};

// Get search suggestions
export const getSearchSuggestions = async (req, res) => {
  try {
    const { query, limit = 10 } = req.query;

    if (!query || query.length < 2) {
      return sendSuccess(res, [], 'No suggestions');
    }

    const searchRegex = new RegExp(query, 'i');

    const [songs, artists, albums] = await Promise.all([
      Song.find({ title: searchRegex })
        .select('title')
        .limit(parseInt(limit) / 3),

      Artist.find({ name: searchRegex })
        .select('name')
        .limit(parseInt(limit) / 3),

      Album.find({ title: searchRegex })
        .select('title')
        .limit(parseInt(limit) / 3),
    ]);

    const suggestions = [
      ...songs.map((s) => ({ type: 'song', name: s.title, id: s._id })),
      ...artists.map((a) => ({ type: 'artist', name: a.name, id: a._id })),
      ...albums.map((al) => ({ type: 'album', name: al.title, id: al._id })),
    ].slice(0, parseInt(limit));

    sendSuccess(res, suggestions, 'Suggestions fetched');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch suggestions', 500);
  }
};
