const express = require('express');
const { query } = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { AppError, asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

/**
 * GET /api/reviews/garage/:garageId
 * Retrieve all reviews and rating summary for a garage.
 */
router.get(
  '/garage/:garageId',
  asyncHandler(async (req, res) => {
    const garageId = Number(req.params.garageId);
    if (!Number.isInteger(garageId) || garageId <= 0) {
      throw new AppError('Invalid garage ID.', 400);
    }

    const reviews = await query(
      `SELECT r.id, r.booking_id, r.garage_id, r.rating, r.comment, r.created_at,
              u.name AS renter_name
       FROM reviews r
       INNER JOIN users u ON u.id = r.renter_id
       WHERE r.garage_id = ?
       ORDER BY r.created_at DESC`,
      [garageId]
    );

    const avgRating =
      reviews.length > 0
        ? Number((reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length).toFixed(1))
        : null;

    res.json({
      garage_id: garageId,
      avg_rating: avgRating,
      review_count: reviews.length,
      reviews,
    });
  })
);

/**
 * POST /api/reviews
 * Submit a 1-5 star review for a completed booking owned by the authenticated renter.
 */
router.post(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const { booking_id, rating, comment = '' } = req.body;
    const bookingId = Number(booking_id);
    const numRating = Number(rating);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError('Valid booking_id is required.', 400);
    }

    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      throw new AppError('Rating must be an integer between 1 and 5.', 400);
    }

    const bookings = await query('SELECT * FROM bookings WHERE id = ?', [bookingId]);
    if (!bookings.length) {
      throw new AppError('Booking not found.', 404);
    }

    const booking = bookings[0];
    if (booking.renter_id !== req.user.id) {
      throw new AppError('You can only review your own bookings.', 403);
    }

    if (booking.status !== 'completed') {
      throw new AppError('Reviews can only be submitted after a booking is marked completed.', 400);
    }

    const existing = await query('SELECT id FROM reviews WHERE booking_id = ?', [bookingId]);
    if (existing.length) {
      throw new AppError('You have already submitted a review for this booking.', 409);
    }

    const result = await query(
      `INSERT INTO reviews (booking_id, garage_id, renter_id, rating, comment)
       VALUES (?, ?, ?, ?, ?)`,
      [bookingId, booking.garage_id, req.user.id, numRating, String(comment).trim() || null]
    );

    const [created] = await query(
      `SELECT r.*, u.name AS renter_name
       FROM reviews r
       INNER JOIN users u ON u.id = r.renter_id
       WHERE r.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      message: 'Thank you for your review!',
      review: created,
    });
  })
);

module.exports = router;
