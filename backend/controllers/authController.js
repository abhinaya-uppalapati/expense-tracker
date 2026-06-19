const User = require('../models/User');
const { generateToken } = require('../utils/jwt');
const ApiResponse = require('../utils/apiResponse');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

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
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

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
