import ListeningHistory from '../models/ListeningHistory.js';
import Likes from '../models/Likes.js';
import Playlist from '../models/Playlist.js';
import Song from '../models/Song.js';
import { sendSuccess, sendError } from '../utils/responseUtils.js';

// Get user dashboard data
export const getDashboardData = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get recently played songs
    const recentlyPlayed = await ListeningHistory.find({ user: userId })
      .populate({
        path: 'song',
        populate: [
          { path: 'artist', select: 'name image' },
          { path: 'album', select: 'title cover' },
        ],
      })
      .sort({ playedAt: -1 })
      .limit(10);

    // Get liked songs
    const likedSongs = await Likes.find({ user: userId, song: { $exists: true } })
      .populate({
        path: 'song',
        populate: [
          { path: 'artist', select: 'name image' },
          { path: 'album', select: 'title cover' },
        ],
      })
      .limit(10);

    // Get user's playlists
    const playlists = await Playlist.find({ owner: userId })
      .limit(5)
      .sort({ createdAt: -1 });

    // Get listening statistics
    const totalListeningTime = await ListeningHistory.aggregate([
      { $match: { user: userId } },
      {
        $group: {
          _id: null,
          totalSeconds: { $sum: '$duration' },
          totalPlays: { $sum: 1 },
        },
      },
    ]);

    sendSuccess(
      res,
      {
        recentlyPlayed: recentlyPlayed.map((h) => h.song),
        likedSongs: likedSongs.map((l) => l.song),
        playlists,
        statistics: totalListeningTime[0] || { totalSeconds: 0, totalPlays: 0 },
      },
      'Dashboard data fetched successfully'
    );
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch dashboard data', 500);
  }
};

// Get listening history
export const getListeningHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, period = 'all' } = req.query;
    const skip = (page - 1) * limit;

    let dateFilter = {};
    const now = new Date();

    if (period === 'week') {
      dateFilter = { playedAt: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
    } else if (period === 'month') {
      dateFilter = { playedAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };
    }

    const history = await ListeningHistory.find({ user: userId, ...dateFilter })
      .populate({
        path: 'song',
        populate: [
          { path: 'artist', select: 'name image' },
          { path: 'album', select: 'title cover' },
        ],
      })
      .sort({ playedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ListeningHistory.countDocuments({ user: userId, ...dateFilter });

    sendSuccess(
      res,
      {
        history: history.map((h) => ({
          ...h.toObject(),
          song: h.song,
        })),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / limit),
        },
      },
      'Listening history fetched'
    );
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch listening history', 500);
  }
};

// Get top songs for user
export const getTopSongs = async (req, res) => {
  try {
    const userId = req.user.id;
    const { period = 'month', limit = 20 } = req.query;

    let dateFilter = {};
    const now = new Date();

    if (period === 'week') {
      dateFilter = { playedAt: { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) } };
    } else if (period === 'month') {
      dateFilter = { playedAt: { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) } };
    } else if (period === 'year') {
      dateFilter = { playedAt: { $gte: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000) } };
    }

    const topSongs = await ListeningHistory.aggregate([
      { $match: { user: userId, ...dateFilter } },
      { $group: { _id: '$song', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'songs',
          localField: '_id',
          foreignField: '_id',
          as: 'songDetails',
        },
      },
      {
        $lookup: {
          from: 'artists',
          localField: 'songDetails.artist',
          foreignField: '_id',
          as: 'artistDetails',
        },
      },
    ]);

    const formattedSongs = await Promise.all(
      topSongs.map(async (item) => {
        const song = await Song.findById(item._id)
          .populate('artist', 'name image')
          .populate('album', 'title cover');
        return { ...song.toObject(), playCount: item.count };
      })
    );

    sendSuccess(res, formattedSongs, 'Top songs fetched');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch top songs', 500);
  }
};

// Get user favorite genres
export const getFavoriteGenres = async (req, res) => {
  try {
    const userId = req.user.id;

    const genres = await ListeningHistory.aggregate([
      { $match: { user: userId } },
      {
        $lookup: {
          from: 'songs',
          localField: 'song',
          foreignField: '_id',
          as: 'song',
        },
      },
      { $unwind: '$song' },
      { $unwind: '$song.genre' },
      { $group: { _id: '$song.genre', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    sendSuccess(res, genres, 'Favorite genres fetched');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch favorite genres', 500);
  }
};
