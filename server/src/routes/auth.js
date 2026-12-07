const express = require('express');
const bcrypt = require('bcryptjs');
const { query } = require('../config/db');
const { authenticate, signToken } = require('../middleware/auth');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

/**
 * POST /api/auth/register
 * Register a new user account (renter or host; all users can act as both seamlessly).
 */
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const {
      name,
      email,
      password,
      phone = null,
      role = 'renter',
      vehicle_number = null,
      payout_info = null,
    } = req.body;

    if (!name || !name.trim()) {
      throw new AppError('Full name is required.', 400);
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new AppError('A valid email address is required.', 400);
    }
    if (!password || password.length < 6) {
      throw new AppError('Password must be at least 6 characters long.', 400);
    }

    const normalizedRole = role === 'host' ? 'host' : 'renter';
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await query('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existing.length) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO users (name, email, password_hash, phone, role, vehicle_number, payout_info)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        normalizedEmail,
        passwordHash,
        phone ? phone.trim() : null,
        normalizedRole,
        vehicle_number ? vehicle_number.trim().toUpperCase() : null,
        payout_info ? payout_info.trim() : null,
      ]
    );

    const [user] = await query(
      'SELECT id, name, email, phone, role, vehicle_number, payout_info, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    const token = signToken(user);

    res.status(201).json({
      message: 'Account created successfully.',
      token,
      user,
    });
  })
);

/**
 * POST /api/auth/login
 * Authenticate with email & password and receive JWT.
 */
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      throw new AppError('Email and password are required.', 400);
    }

    const normalizedEmail = email.trim().toLowerCase();
    const users = await query('SELECT * FROM users WHERE email = ?', [normalizedEmail]);

    if (!users.length) {
      throw new AppError('Invalid email or password.', 401);
    }

    const userRecord = users[0];
    const isMatch = await bcrypt.compare(password, userRecord.password_hash);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401);
    }

    const user = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      phone: userRecord.phone,
      role: userRecord.role,
      vehicle_number: userRecord.vehicle_number,
      payout_info: userRecord.payout_info,
      created_at: userRecord.created_at,
    };

    const token = signToken(user);

    res.json({
      message: 'Logged in successfully.',
      token,
      user,
    });
  })
);

/**
 * GET /api/auth/me
 * Return current authenticated user profile.
 */
router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  })
);

/**
 * PUT /api/auth/profile
 * Update profile details: name, phone, vehicle_number, payout_info, and optional renter/host role toggle.
 */
router.put(
  '/profile',
  authenticate,
  asyncHandler(async (req, res) => {
    const { name, phone, vehicle_number, payout_info, role } = req.body;

    if (name !== undefined && !String(name).trim()) {
      throw new AppError('Name cannot be empty.', 400);
    }

    // Preserve admin role; allow non-admins to switch primary role between renter & host
    let nextRole = req.user.role;
    if (req.user.role !== 'admin' && (role === 'renter' || role === 'host')) {
      nextRole = role;
    }

    await query(
      `UPDATE users
       SET name = ?, phone = ?, vehicle_number = ?, payout_info = ?, role = ?
       WHERE id = ?`,
      [
        name !== undefined ? String(name).trim() : req.user.name,
        phone !== undefined ? (String(phone).trim() || null) : req.user.phone,
        vehicle_number !== undefined
          ? (String(vehicle_number).trim().toUpperCase() || null)
          : req.user.vehicle_number,
        payout_info !== undefined ? (String(payout_info).trim() || null) : req.user.payout_info,
        nextRole,
        req.user.id,
      ]
    );

    const [updated] = await query(
      'SELECT id, name, email, phone, role, vehicle_number, payout_info, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    res.json({
      message: 'Profile updated successfully.',
      user: updated,
    });
  })
);

module.exports = router;
