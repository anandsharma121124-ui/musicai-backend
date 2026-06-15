import User from '../models/User.js';
import { sendSuccess, sendError } from '../utils/responseUtils.js';

// Get user profile
export const getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id).select('-password');

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    sendSuccess(res, user, 'User profile fetched successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch user profile', 500);
  }
};

// Update user profile
export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { username, bio, avatar, favoriteGenres } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    if (username) user.username = username;
    if (bio) user.bio = bio;
    if (avatar) user.avatar = avatar;
    if (favoriteGenres) user.favoriteGenres = favoriteGenres;

    await user.save();

    sendSuccess(res, user, 'Profile updated successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to update profile', 500);
  }
};

// Delete user account
export const deleteUserAccount = async (req, res) => {
  try {
    const userId = req.user.id;
    const { password } = req.body;

    if (!password) {
      return sendError(res, 'Password is required to delete account', 400);
    }

    const user = await User.findById(userId).select('+password');

    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return sendError(res, 'Invalid password', 401);
    }

    await User.deleteOne({ _id: userId });

    sendSuccess(res, null, 'Account deleted successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to delete account', 500);
  }
};
