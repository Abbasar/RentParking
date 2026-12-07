const express = require('express');
const { pool, query } = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const {
  parseDateTime,
  isWithinSchedule,
  calculateBookingPrice,
} = require('../utils/pricing');

const router = express.Router();

/**
 * GET /api/bookings/check-availability
 * Live conflict check and automatic price quote for a garage + time window.
 */
router.get(
  '/check-availability',
  asyncHandler(async (req, res) => {
    const { garage_id, start_time, end_time } = req.query;
    const garageId = Number(garage_id);

    if (!Number.isInteger(garageId) || garageId <= 0) {
      throw new AppError('Valid garage_id is required.', 400);
    }

    const startParsed = parseDateTime(start_time, 'start_time');
    const endParsed = parseDateTime(end_time, 'end_time');

    const garages = await query('SELECT * FROM garages WHERE id = ?', [garageId]);
    if (!garages.length) {
      throw new AppError('Garage not found.', 404);
    }

    const garage = garages[0];
    if (!garage.is_active || garage.is_suspended) {
      return res.json({
        available: false,
        reason: 'This parking spot is currently inactive or unavailable.',
      });
    }

    const pricing = calculateBookingPrice(
      startParsed.dateObj,
      endParsed.dateObj,
      garage.hourly_rate,
      garage.daily_rate
    );

    if (!isWithinSchedule(startParsed, endParsed, garage.available_from, garage.available_to)) {
      return res.json({
        available: false,
        reason: `Requested time is outside host hours (${garage.available_from.slice(0, 5)} – ${garage.available_to.slice(0, 5)}).`,
        pricing,
      });
    }

    const conflicts = await query(
      `SELECT id, start_time, end_time, status
       FROM bookings
       WHERE garage_id = ?
         AND status IN ('pending', 'approved')
         AND start_time < ?
         AND end_time > ?`,
      [garageId, endParsed.mysqlStr, startParsed.mysqlStr]
    );

    if (conflicts.length > 0) {
      return res.json({
        available: false,
        reason: 'This time slot overlaps with an existing reservation.',
        conflicts,
        pricing,
      });
    }

    return res.json({
      available: true,
      pricing,
    });
  })
);

/**
 * POST /api/bookings
 * Create a new time-slot booking with transactional row-locking conflict detection.
 */
router.post(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const { garage_id, start_time, end_time, vehicle_number, notes = null } = req.body;
    const garageId = Number(garage_id);

    if (!Number.isInteger(garageId) || garageId <= 0) {
      throw new AppError('Valid garage_id is required.', 400);
    }

    const startParsed = parseDateTime(start_time, 'start_time');
    const endParsed = parseDateTime(end_time, 'end_time');

    if (startParsed.dateObj < new Date(Date.now() - 15 * 60 * 1000)) {
      throw new AppError('Booking start time cannot be in the past.', 400);
    }

    const plateNumber = (vehicle_number || req.user.vehicle_number || '').trim().toUpperCase();
    if (!plateNumber) {
      throw new AppError('Vehicle plate number is required to book a parking spot.', 400);
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();

      // Lock garage row to prevent concurrent overlapping bookings (race-condition safe)
      const [garages] = await conn.execute(
        'SELECT * FROM garages WHERE id = ? FOR UPDATE',
        [garageId]
      );

      if (!garages.length) {
        throw new AppError('Garage listing not found.', 404);
      }

      const garage = garages[0];

      if (!garage.is_active || garage.is_suspended) {
        throw new AppError('This parking space is currently unavailable for booking.', 400);
      }

      if (garage.host_id === req.user.id) {
        throw new AppError('You cannot book your own parking space.', 400);
      }

      if (!isWithinSchedule(startParsed, endParsed, garage.available_from, garage.available_to)) {
        throw new AppError(
          `Requested time falls outside this spot's operating hours (${garage.available_from.slice(0, 5)} – ${garage.available_to.slice(0, 5)}).`,
          400
        );
      }

      // Conflict Detection Query
      const [conflicts] = await conn.execute(
        `SELECT id, start_time, end_time, status
         FROM bookings
         WHERE garage_id = ?
           AND status IN ('pending', 'approved')
           AND start_time < ?
           AND end_time > ?`,
        [garageId, endParsed.mysqlStr, startParsed.mysqlStr]
      );

      if (conflicts.length > 0) {
        throw new AppError(
          'Time slot unavailable: another booking overlaps this timeframe.',
          409,
          { conflicts }
        );
      }

      const pricing = calculateBookingPrice(
        startParsed.dateObj,
        endParsed.dateObj,
        garage.hourly_rate,
        garage.daily_rate
      );

      const [insertResult] = await conn.execute(
        `INSERT INTO bookings (
          garage_id, renter_id, start_time, end_time, total_hours, total_price,
          status, payment_status, vehicle_number, notes
        ) VALUES (?, ?, ?, ?, ?, ?, 'pending', 'unpaid', ?, ?)`,
        [
          garageId,
          req.user.id,
          startParsed.mysqlStr,
          endParsed.mysqlStr,
          pricing.totalHours,
          pricing.totalPrice,
          plateNumber,
          notes ? String(notes).trim() : null,
        ]
      );

      // Save vehicle plate to user profile if they didn't have one set yet
      if (!req.user.vehicle_number && plateNumber) {
        await conn.execute('UPDATE users SET vehicle_number = ? WHERE id = ?', [
          plateNumber,
          req.user.id,
        ]);
      }

      await conn.commit();

      const [created] = await query(
        `SELECT b.*, g.title AS garage_title, g.address AS garage_address, g.area AS garage_area,
                g.image_url AS garage_image, u.name AS host_name, u.phone AS host_phone
         FROM bookings b
         INNER JOIN garages g ON g.id = b.garage_id
         INNER JOIN users u ON u.id = g.host_id
         WHERE b.id = ?`,
        [insertResult.insertId]
      );

      res.status(201).json({
        message: 'Booking request submitted! Waiting for host approval.',
        booking: created,
        pricing,
      });
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  })
);

/**
 * GET /api/bookings/my-bookings
 * Renter dashboard bookings with garage, host contact, and review status.
 */
router.get(
  '/my-bookings',
  authenticate,
  asyncHandler(async (req, res) => {
    const bookings = await query(
      `SELECT
        b.*,
        g.title AS garage_title,
        g.address AS garage_address,
        g.area AS garage_area,
        g.vehicle_type,
        g.image_url AS garage_image,
        g.available_from,
        g.available_to,
        h.name AS host_name,
        h.phone AS host_phone,
        h.email AS host_email,
        r.id AS review_id,
        r.rating AS review_rating
      FROM bookings b
      INNER JOIN garages g ON g.id = b.garage_id
      INNER JOIN users h ON h.id = g.host_id
      LEFT JOIN reviews r ON r.booking_id = b.id
      WHERE b.renter_id = ?
      ORDER BY b.start_time DESC`,
      [req.user.id]
    );

    res.json({ bookings });
  })
);

/**
 * GET /api/bookings/host-bookings
 * Host dashboard incoming bookings + earnings summary.
 */
router.get(
  '/host-bookings',
  authenticate,
  asyncHandler(async (req, res) => {
    const bookings = await query(
      `SELECT
        b.*,
        g.title AS garage_title,
        g.address AS garage_address,
        g.area AS garage_area,
        g.vehicle_type,
        renter.name AS renter_name,
        renter.email AS renter_email,
        renter.phone AS renter_phone
      FROM bookings b
      INNER JOIN garages g ON g.id = b.garage_id
      INNER JOIN users renter ON renter.id = b.renter_id
      WHERE g.host_id = ?
      ORDER BY
        CASE WHEN b.status = 'pending' THEN 0 ELSE 1 END,
        b.start_time DESC`,
      [req.user.id]
    );

    const [stats] = await query(
      `SELECT
        COALESCE(SUM(CASE WHEN b.status IN ('approved', 'completed') THEN b.total_price ELSE 0 END), 0) AS total_earnings,
        COALESCE(SUM(CASE WHEN b.payment_status = 'paid' AND b.status IN ('approved', 'completed') THEN b.total_price ELSE 0 END), 0) AS paid_earnings,
        COUNT(CASE WHEN b.status = 'pending' THEN 1 END) AS pending_count,
        COUNT(CASE WHEN b.status = 'approved' THEN 1 END) AS approved_count,
        COUNT(CASE WHEN b.status = 'completed' THEN 1 END) AS completed_count
      FROM bookings b
      INNER JOIN garages g ON g.id = b.garage_id
      WHERE g.host_id = ?`,
      [req.user.id]
    );

    res.json({
      bookings,
      stats: {
        total_earnings: Number(stats?.total_earnings || 0),
        paid_earnings: Number(stats?.paid_earnings || 0),
        pending_count: Number(stats?.pending_count || 0),
        approved_count: Number(stats?.approved_count || 0),
        completed_count: Number(stats?.completed_count || 0),
      },
    });
  })
);

/**
 * PATCH /api/bookings/:id/status
 * Update booking lifecycle status:
 * - Host can: pending -> approved | rejected, approved -> completed | cancelled
 * - Renter can: pending | approved -> cancelled
 * - Admin can perform any valid transition.
 */
router.patch(
  '/:id/status',
  authenticate,
  asyncHandler(async (req, res) => {
    const bookingId = Number(req.params.id);
    const { status } = req.body;

    const validStatuses = ['approved', 'rejected', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      throw new AppError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
    }

    const rows = await query(
      `SELECT b.*, g.host_id
       FROM bookings b
       INNER JOIN garages g ON g.id = b.garage_id
       WHERE b.id = ?`,
      [bookingId]
    );

    if (!rows.length) {
      throw new AppError('Booking not found.', 404);
    }

    const booking = rows[0];
    const isHost = booking.host_id === req.user.id;
    const isRenter = booking.renter_id === req.user.id;
    const isAdmin = req.user.role === 'admin';

    if (!isHost && !isRenter && !isAdmin) {
      throw new AppError('You are not authorized to update this booking.', 403);
    }

    if (['approved', 'rejected', 'completed'].includes(status) && !isHost && !isAdmin) {
      throw new AppError('Only the host can approve, reject, or complete a booking.', 403);
    }

    if (status === 'approved' && booking.status !== 'pending') {
      throw new AppError('Only pending bookings can be approved.', 400);
    }
    if (status === 'rejected' && booking.status !== 'pending') {
      throw new AppError('Only pending bookings can be rejected.', 400);
    }
    if (status === 'completed' && booking.status !== 'approved') {
      throw new AppError('Only approved bookings can be marked as completed.', 400);
    }
    if (status === 'cancelled' && !['pending', 'approved'].includes(booking.status)) {
      throw new AppError('This booking can no longer be cancelled.', 400);
    }

    const nextPaymentStatus =
      status === 'completed' ? 'paid' : booking.payment_status;

    await query(
      'UPDATE bookings SET status = ?, payment_status = ? WHERE id = ?',
      [status, nextPaymentStatus, bookingId]
    );

    const [updated] = await query('SELECT * FROM bookings WHERE id = ?', [bookingId]);
    res.json({
      message: `Booking marked as ${status}.`,
      booking: updated,
    });
  })
);

/**
 * PATCH /api/bookings/:id/pay
 * Simulate instant payment by renter for an approved or pending booking.
 */
router.patch(
  '/:id/pay',
  authenticate,
  asyncHandler(async (req, res) => {
    const bookingId = Number(req.params.id);
    const rows = await query('SELECT * FROM bookings WHERE id = ?', [bookingId]);
    if (!rows.length) {
      throw new AppError('Booking not found.', 404);
    }

    const booking = rows[0];
    if (booking.renter_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('Only the renter can pay for this booking.', 403);
    }

    if (!['pending', 'approved'].includes(booking.status)) {
      throw new AppError('Cannot pay for a rejected, cancelled, or completed booking.', 400);
    }

    await query("UPDATE bookings SET payment_status = 'paid' WHERE id = ?", [bookingId]);
    const [updated] = await query('SELECT * FROM bookings WHERE id = ?', [bookingId]);

    res.json({
      message: 'Payment confirmed! Your digital parking pass is ready.',
      booking: updated,
    });
  })
);

module.exports = router;
