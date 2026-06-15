import User from '../models/User.js';
import { generateToken } from '../utils/jwtUtils.js';
import { sendSuccess, sendError } from '../utils/responseUtils.js';
import { body, validationResult } from 'express-validator';

export const register = async (req, res) => {
  try {
    const { username, email, password, confirmPassword } = req.body;

    // Validation
    if (!username || !email || !password || !confirmPassword) {
      return sendError(res, 'All fields are required', 400);
    }

    if (password !== confirmPassword) {
      return sendError(res, 'Passwords do not match', 400);
    }

    // Check if user already exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return sendError(res, 'User already exists with this email or username', 400);
    }

    // Create new user
    const user = new User({
      username,
      email,
      password,
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    // Return user (without password)
    const userResponse = user.toObject();
    delete userResponse.password;

    sendSuccess(
      res,
      {
        user: userResponse,
        token,
      },
      'User registered successfully',
      201
    );
  } catch (error) {
    console.error('Registration error:', error);
    sendError(res, error.message || 'Registration failed', 500);
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return sendError(res, 'Email and password are required', 400);
    }

    // Find user and select password field
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return sendError(res, 'Invalid email or password', 401);
    }

    // Compare passwords
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return sendError(res, 'Invalid email or password', 401);
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    // Return user (without password)
    const userResponse = user.toObject();
    delete userResponse.password;

    sendSuccess(
      res,
      {
        user: userResponse,
        token,
      },
      'Login successful'
    );
  } catch (error) {
    console.error('Login error:', error);
    sendError(res, error.message || 'Login failed', 500);
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    sendSuccess(res, user, 'User fetched successfully');
  } catch (error) {
    sendError(res, error.message || 'Failed to fetch user', 500);
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { username, bio, avatar, favoriteGenres } = req.body;
    const userId = req.user.id;

    const user = await User.findById(userId);
    if (!user) {
      return sendError(res, 'User not found', 404);
    }

    // Update fields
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
