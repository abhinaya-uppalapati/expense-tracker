const mongoose = require('mongoose');
const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const ApiResponse = require('../utils/apiResponse');

const fallbackUsers = new Map();

const buildUserResponse = (user) => ({
  id: user.id || user._id,
  name: user.name,
  email: user.email,
});

const useFallbackAuth = () => {
  return process.env.USE_FALLBACK_AUTH === 'true' || process.env.MONGO_URI?.includes('example') || false;
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return ApiResponse.badRequest(res, 'Name, email, and password are required.');
    }

    if (useFallbackAuth()) {
      const existingUser = fallbackUsers.get(email.toLowerCase());
      if (existingUser) {
        return ApiResponse.badRequest(res, 'Email already registered.');
      }

      const userId = new mongoose.Types.ObjectId().toString();
      const user = { id: userId, name, email: email.toLowerCase(), password };
      fallbackUsers.set(user.email, user);
      const token = generateToken(user.id);
      return ApiResponse.created(res, { token, user: buildUserResponse(user) }, 'Registration successful');
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return ApiResponse.badRequest(res, 'Email already registered.');
    }

    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);

    return ApiResponse.created(res, {
      token,
      user: { id: user._id, name: user.name, email: user.email },
    }, 'Registration successful');
  } catch (error) {
    console.error('Register error:', error);
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return ApiResponse.badRequest(res, 'Email and password are required.');
    }

    if (useFallbackAuth()) {
      const user = fallbackUsers.get(email.toLowerCase());
      if (!user || user.password !== password) {
        return ApiResponse.unauthorized(res, 'Invalid email or password.');
      }

      const token = generateToken(user.id);
      return ApiResponse.success(res, { token, user: buildUserResponse(user) }, 'Login successful');
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return ApiResponse.unauthorized(res, 'Invalid email or password.');
    }

    const token = generateToken(user._id);

    return ApiResponse.success(res, {
      token,
      user: { id: user._id, name: user.name, email: user.email },
    }, 'Login successful');
  } catch (error) {
    console.error('Login error:', error);
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    return ApiResponse.success(res, { user: req.user }, 'Profile fetched');
  } catch (error) {
    next(error);
  }
};

// @desc    Update profile
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name },
      { new: true, runValidators: true }
    );
    return ApiResponse.success(res, { user }, 'Profile updated');
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getProfile, updateProfile };
