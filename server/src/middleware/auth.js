const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { AppError, asyncHandler } = require('./errorHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'parkshare_dev_secret_change_in_prod';

function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/**
 * Require a valid Bearer JWT and attach fresh user record to req.user.
 */
const authenticate = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  const token = authHeader.slice(7).trim();
  const payload = jwt.verify(token, JWT_SECRET);

  const users = await query(
    'SELECT id, name, email, phone, role, vehicle_number, payout_info, created_at FROM users WHERE id = ?',
    [payload.id]
  );

  if (!users.length) {
    throw new AppError('User account no longer exists.', 401);
  }

  req.user = users[0];
  next();
});

/**
 * Role-based access control middleware.
 */
function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    return next();
  };
}

module.exports = {
  signToken,
  authenticate,
  requireRole,
};
