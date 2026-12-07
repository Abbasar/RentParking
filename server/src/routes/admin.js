const express = require('express');
const { query } = require('../config/db');
const { authenticate, requireRole } = require('../middleware/auth');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { parseJsonArray } = require('../utils/pricing');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticate, requireRole('admin'));

/**
 * GET /api/admin/stats
 * Platform overview metrics for the Admin Panel.
 */
router.get(
  '/stats',
  asyncHandler(async (_req, res) => {
    const [userStats] = await query(
      `SELECT
        COUNT(*) AS total_users,
        COUNT(CASE WHEN role = 'host' THEN 1 END) AS total_hosts,
        COUNT(CASE WHEN role = 'renter' THEN 1 END) AS total_renters
       FROM users`
    );

    const [garageStats] = await query(
      `SELECT
        COUNT(*) AS total_listings,
        COUNT(CASE WHEN is_active = 1 AND is_suspended = 0 THEN 1 END) AS active_listings,
        COUNT(CASE WHEN is_verified = 1 THEN 1 END) AS verified_listings,
        COUNT(CASE WHEN is_suspended = 1 THEN 1 END) AS suspended_listings
       FROM garages`
    );

    const [bookingStats] = await query(
      `SELECT
        COUNT(*) AS total_bookings,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) AS pending_bookings,
        COUNT(CASE WHEN status = 'approved' THEN 1 END) AS approved_bookings,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) AS completed_bookings,
        COALESCE(SUM(CASE WHEN status IN ('approved', 'completed') THEN total_price ELSE 0 END), 0) AS gross_booking_volume
       FROM bookings`
    );

    res.json({
      stats: {
        ...userStats,
        ...garageStats,
        ...bookingStats,
        gross_booking_volume: Number(bookingStats?.gross_booking_volume || 0),
      },
    });
  })
);

/**
 * GET /api/admin/listings
 * List all garages (including inactive/suspended) with host info for moderation.
 */
router.get(
  '/listings',
  asyncHandler(async (_req, res) => {
    const rows = await query(
      `SELECT
        g.*,
        u.name AS host_name,
        u.email AS host_email,
        COUNT(DISTINCT b.id) AS booking_count,
        AVG(r.rating) AS avg_rating
      FROM garages g
      INNER JOIN users u ON u.id = g.host_id
      LEFT JOIN bookings b ON b.garage_id = g.id
      LEFT JOIN reviews r ON r.garage_id = g.id
      GROUP BY g.id
      ORDER BY g.is_suspended DESC, g.is_verified ASC, g.created_at DESC`
    );

    const listings = rows.map((row) => ({
      ...row,
      hourly_rate: Number(row.hourly_rate),
      daily_rate: Number(row.daily_rate),
      is_active: Boolean(row.is_active),
      is_verified: Boolean(row.is_verified),
      is_suspended: Boolean(row.is_suspended),
      amenities: parseJsonArray(row.amenities_json, []),
      avg_rating: row.avg_rating ? Number(Number(row.avg_rating).toFixed(1)) : null,
    }));

    res.json({ listings });
  })
);

/**
 * PATCH /api/admin/listings/:id/verify
 * Verify or unverify a garage listing.
 */
router.patch(
  '/listings/:id/verify',
  asyncHandler(async (req, res) => {
    const garageId = Number(req.params.id);
    const { is_verified } = req.body;

    const existing = await query('SELECT id FROM garages WHERE id = ?', [garageId]);
    if (!existing.length) {
      throw new AppError('Listing not found.', 404);
    }

    await query('UPDATE garages SET is_verified = ? WHERE id = ?', [is_verified ? 1 : 0, garageId]);
    res.json({
      message: is_verified ? 'Listing verified.' : 'Listing verification removed.',
      id: garageId,
      is_verified: Boolean(is_verified),
    });
  })
);

/**
 * PATCH /api/admin/listings/:id/suspend
 * Suspend or restore a garage listing.
 */
router.patch(
  '/listings/:id/suspend',
  asyncHandler(async (req, res) => {
    const garageId = Number(req.params.id);
    const { is_suspended } = req.body;

    const existing = await query('SELECT id FROM garages WHERE id = ?', [garageId]);
    if (!existing.length) {
      throw new AppError('Listing not found.', 404);
    }

    await query('UPDATE garages SET is_suspended = ? WHERE id = ?', [is_suspended ? 1 : 0, garageId]);
    res.json({
      message: is_suspended ? 'Listing suspended.' : 'Listing restored.',
      id: garageId,
      is_suspended: Boolean(is_suspended),
    });
  })
);

/**
 * GET /api/admin/users
 * View registered users and their activity counts.
 */
router.get(
  '/users',
  asyncHandler(async (_req, res) => {
    const users = await query(
      `SELECT
        u.id, u.name, u.email, u.phone, u.role, u.vehicle_number, u.created_at,
        COUNT(DISTINCT g.id) AS listing_count,
        COUNT(DISTINCT b.id) AS booking_count
      FROM users u
      LEFT JOIN garages g ON g.host_id = u.id
      LEFT JOIN bookings b ON b.renter_id = u.id
      GROUP BY u.id
      ORDER BY u.created_at DESC`
    );

    res.json({ users });
  })
);

module.exports = router;
