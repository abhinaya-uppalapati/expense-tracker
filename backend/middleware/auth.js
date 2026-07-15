const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');

const useFallbackAuth = () => {
  return process.env.USE_FALLBACK_AUTH === 'true' || process.env.MONGO_URI?.includes('example') || false;
};

const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return ApiResponse.unauthorized(res, 'No token provided. Please log in.');
    }

    const decoded = verifyToken(token);
    if (!decoded?.id) {
      return ApiResponse.unauthorized(res, 'Invalid token payload.');
    }

    if (useFallbackAuth()) {
      req.user = { _id: decoded.id, id: decoded.id };
      return next();
    }

    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return ApiResponse.unauthorized(res, 'User no longer exists.');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return ApiResponse.unauthorized(res, 'Invalid token.');
    }
    if (error.name === 'TokenExpiredError') {
      return ApiResponse.unauthorized(res, 'Token expired. Please log in again.');
    }
    return ApiResponse.unauthorized(res, 'Authentication failed.');
  }
};

module.exports = { protect };
