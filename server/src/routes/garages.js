const express = require('express');
const { query } = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { AppError, asyncHandler } = require('../middleware/errorHandler');
const { parseDateTime, parseJsonArray } = require('../utils/pricing');

const router = express.Router();

const VALID_VEHICLE_TYPES = ['Bike', 'Sedan', 'SUV', 'Microbus'];
const DEFAULT_IMAGE = '/images/garage-covered.jpg';

function formatGarageRow(row) {
  return {
    ...row,
    hourly_rate: Number(row.hourly_rate),
    daily_rate: Number(row.daily_rate),
    latitude: row.latitude !== null && row.latitude !== undefined ? Number(row.latitude) : null,
    longitude: row.longitude !== null && row.longitude !== undefined ? Number(row.longitude) : null,
    is_active: Boolean(row.is_active),
    is_verified: Boolean(row.is_verified),
    is_suspended: Boolean(row.is_suspended),
    amenities: parseJsonArray(row.amenities_json, []),
    image_urls: parseJsonArray(row.image_urls_json, row.image_url ? [row.image_url] : []),
    avg_rating: row.avg_rating !== null && row.avg_rating !== undefined ? Number(Number(row.avg_rating).toFixed(1)) : null,
    review_count: Number(row.review_count || 0),
  };
}

/**
 * GET /api/garages
 * Smart Search with area, vehicle_type, price range, amenities, and conflict-free time-slot filtering.
 */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const {
      area,
      vehicle_type,
      date,
      start_time,
      end_time,
      min_price,
      max_price,
      amenities,
      sort = 'recommended',
    } = req.query;

    const conditions = ['g.is_active = 1', 'g.is_suspended = 0'];
    const params = [];

    if (area && area.trim()) {
      const likeTerm = `%${area.trim()}%`;
      conditions.push('(g.area LIKE ? OR g.address LIKE ? OR g.title LIKE ?)');
      params.push(likeTerm, likeTerm, likeTerm);
    }

    if (vehicle_type && VALID_VEHICLE_TYPES.includes(vehicle_type)) {
      conditions.push('g.vehicle_type = ?');
      params.push(vehicle_type);
    }

    if (min_price !== undefined && min_price !== '' && !Number.isNaN(Number(min_price))) {
      conditions.push('g.hourly_rate >= ?');
      params.push(Number(min_price));
    }

    if (max_price !== undefined && max_price !== '' && !Number.isNaN(Number(max_price))) {
      conditions.push('g.hourly_rate <= ?');
      params.push(Number(max_price));
    }

    if (amenities && amenities.trim()) {
      const requestedAmenities = amenities
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);
      for (const amenity of requestedAmenities) {
        conditions.push('JSON_CONTAINS(g.amenities_json, JSON_QUOTE(?))');
        params.push(amenity);
      }
    }

    // Conflict Detection Filter when Date + Start Time + End Time are provided
    if (date && start_time && end_time) {
      const startParsed = parseDateTime(`${date} ${start_time}`, 'start_time');
      const endParsed = parseDateTime(`${date} ${end_time}`, 'end_time');

      if (endParsed.dateObj <= startParsed.dateObj) {
        throw new AppError('End time must be after start time.', 400);
      }

      // Check garage daily operating schedule
      conditions.push(
        `((g.available_from = '00:00:00' AND g.available_to >= '23:59:00') OR (g.available_from <= ? AND g.available_to >= ?))`
      );
      params.push(startParsed.timePart, endParsed.timePart);

      // Exclude garages with overlapping pending or approved bookings
      conditions.push(`
        NOT EXISTS (
          SELECT 1
          FROM bookings b
          WHERE b.garage_id = g.id
            AND b.status IN ('pending', 'approved')
            AND b.start_time < ?
            AND b.end_time > ?
        )
      `);
      params.push(endParsed.mysqlStr, startParsed.mysqlStr);
    }

    let orderBy = 'g.is_verified DESC, avg_rating DESC, g.created_at DESC';
    if (sort === 'price_asc') orderBy = 'g.hourly_rate ASC';
    if (sort === 'price_desc') orderBy = 'g.hourly_rate DESC';
    if (sort === 'rating_desc') orderBy = 'avg_rating DESC, review_count DESC';
    if (sort === 'newest') orderBy = 'g.created_at DESC';

    const sql = `
      SELECT
        g.*,
        u.name AS host_name,
        u.phone AS host_phone,
        AVG(r.rating) AS avg_rating,
        COUNT(DISTINCT r.id) AS review_count
      FROM garages g
      INNER JOIN users u ON u.id = g.host_id
      LEFT JOIN reviews r ON r.garage_id = g.id
      WHERE ${conditions.join(' AND ')}
      GROUP BY g.id
      ORDER BY ${orderBy}
    `;

    const rows = await query(sql, params);
    res.json({
      count: rows.length,
      garages: rows.map(formatGarageRow),
    });
  })
);

/**
 * GET /api/garages/my-listings
 * Host's own listings with booking & review statistics.
 */
router.get(
  '/my-listings',
  authenticate,
  asyncHandler(async (req, res) => {
    const rows = await query(
      `SELECT
        g.*,
        AVG(r.rating) AS avg_rating,
        COUNT(DISTINCT r.id) AS review_count,
        COUNT(DISTINCT CASE WHEN b.status = 'pending' THEN b.id END) AS pending_bookings,
        COUNT(DISTINCT CASE WHEN b.status IN ('approved', 'completed') THEN b.id END) AS confirmed_bookings
      FROM garages g
      LEFT JOIN reviews r ON r.garage_id = g.id
      LEFT JOIN bookings b ON b.garage_id = g.id
      WHERE g.host_id = ?
      GROUP BY g.id
      ORDER BY g.created_at DESC`,
      [req.user.id]
    );

    res.json({
      garages: rows.map(formatGarageRow),
    });
  })
);

/**
 * GET /api/garages/:id
 * Single garage details with host info, reviews, and upcoming booked windows.
 */
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const garageId = Number(req.params.id);
    if (!Number.isInteger(garageId) || garageId <= 0) {
      throw new AppError('Invalid garage ID.', 400);
    }

    const rows = await query(
      `SELECT
        g.*,
        u.name AS host_name,
        u.phone AS host_phone,
        u.email AS host_email,
        u.created_at AS host_joined_at,
        AVG(r.rating) AS avg_rating,
        COUNT(DISTINCT r.id) AS review_count
      FROM garages g
      INNER JOIN users u ON u.id = g.host_id
      LEFT JOIN reviews r ON r.garage_id = g.id
      WHERE g.id = ?
      GROUP BY g.id`,
      [garageId]
    );

    if (!rows.length) {
      throw new AppError('Garage listing not found.', 404);
    }

    const reviews = await query(
      `SELECT
        r.id, r.booking_id, r.rating, r.comment, r.created_at,
        u.name AS renter_name
      FROM reviews r
      INNER JOIN users u ON u.id = r.renter_id
      WHERE r.garage_id = ?
      ORDER BY r.created_at DESC`,
      [garageId]
    );

    const upcomingBookings = await query(
      `SELECT id, start_time, end_time, status
       FROM bookings
       WHERE garage_id = ?
         AND status IN ('pending', 'approved')
         AND end_time >= NOW()
       ORDER BY start_time ASC`,
      [garageId]
    );

    res.json({
      garage: formatGarageRow(rows[0]),
      reviews,
      booked_slots: upcomingBookings,
    });
  })
);

/**
 * POST /api/garages
 * Create a new parking spot listing. Any authenticated user can become a host seamlessly.
 */
router.post(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const {
      title,
      description,
      address,
      area,
      latitude = null,
      longitude = null,
      vehicle_type = 'Sedan',
      hourly_rate,
      daily_rate,
      amenities = [],
      image_url,
      image_urls = [],
      available_from = '08:00:00',
      available_to = '20:00:00',
      is_active = true,
    } = req.body;

    if (!title?.trim() || !description?.trim() || !address?.trim() || !area?.trim()) {
      throw new AppError('Title, description, address, and area are required.', 400);
    }

    if (!VALID_VEHICLE_TYPES.includes(vehicle_type)) {
      throw new AppError(`Vehicle type must be one of: ${VALID_VEHICLE_TYPES.join(', ')}`, 400);
    }

    const hRate = Number(hourly_rate);
    const dRate = Number(daily_rate);
    if (Number.isNaN(hRate) || hRate <= 0 || Number.isNaN(dRate) || dRate <= 0) {
      throw new AppError('Hourly rate and daily rate must be positive numbers.', 400);
    }

    const cleanImageUrls = Array.isArray(image_urls)
      ? image_urls.map((u) => String(u).trim()).filter(Boolean)
      : [];
    const primaryImage = (image_url && String(image_url).trim()) || cleanImageUrls[0] || DEFAULT_IMAGE;
    if (!cleanImageUrls.length) {
      cleanImageUrls.push(primaryImage);
    }

    const cleanAmenities = Array.isArray(amenities) ? amenities.filter(Boolean) : [];
    const normFrom = available_from.length === 5 ? `${available_from}:00` : available_from;
    const normTo = available_to.length === 5 ? `${available_to}:00` : available_to;

    const result = await query(
      `INSERT INTO garages (
        host_id, title, description, address, area, latitude, longitude,
        vehicle_type, hourly_rate, daily_rate, amenities_json, image_url, image_urls_json,
        available_from, available_to, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        title.trim(),
        description.trim(),
        address.trim(),
        area.trim(),
        latitude !== null && latitude !== '' ? Number(latitude) : null,
        longitude !== null && longitude !== '' ? Number(longitude) : null,
        vehicle_type,
        hRate,
        dRate,
        JSON.stringify(cleanAmenities),
        primaryImage,
        JSON.stringify(cleanImageUrls),
        normFrom,
        normTo,
        is_active ? 1 : 0,
      ]
    );

    const [created] = await query('SELECT * FROM garages WHERE id = ?', [result.insertId]);

    res.status(201).json({
      message: 'Parking space listed successfully.',
      garage: formatGarageRow(created),
    });
  })
);

/**
 * PUT /api/garages/:id
 * Edit an existing garage listing (host owner or admin).
 */
router.put(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const garageId = Number(req.params.id);
    const existing = await query('SELECT * FROM garages WHERE id = ?', [garageId]);
    if (!existing.length) {
      throw new AppError('Garage listing not found.', 404);
    }

    const current = existing[0];
    if (current.host_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('You can only edit your own listings.', 403);
    }

    const {
      title = current.title,
      description = current.description,
      address = current.address,
      area = current.area,
      latitude = current.latitude,
      longitude = current.longitude,
      vehicle_type = current.vehicle_type,
      hourly_rate = current.hourly_rate,
      daily_rate = current.daily_rate,
      amenities,
      image_url,
      image_urls,
      available_from = current.available_from,
      available_to = current.available_to,
      is_active = current.is_active,
    } = req.body;

    if (!VALID_VEHICLE_TYPES.includes(vehicle_type)) {
      throw new AppError(`Vehicle type must be one of: ${VALID_VEHICLE_TYPES.join(', ')}`, 400);
    }

    const nextAmenities = Array.isArray(amenities)
      ? amenities.filter(Boolean)
      : parseJsonArray(current.amenities_json, []);

    const nextImageUrls = Array.isArray(image_urls)
      ? image_urls.map((u) => String(u).trim()).filter(Boolean)
      : parseJsonArray(current.image_urls_json, [current.image_url]);

    const nextPrimaryImage =
      (image_url && String(image_url).trim()) || nextImageUrls[0] || current.image_url || DEFAULT_IMAGE;

    const normFrom = String(available_from).length === 5 ? `${available_from}:00` : available_from;
    const normTo = String(available_to).length === 5 ? `${available_to}:00` : available_to;

    await query(
      `UPDATE garages
       SET title = ?, description = ?, address = ?, area = ?, latitude = ?, longitude = ?,
           vehicle_type = ?, hourly_rate = ?, daily_rate = ?, amenities_json = ?,
           image_url = ?, image_urls_json = ?, available_from = ?, available_to = ?, is_active = ?
       WHERE id = ?`,
      [
        String(title).trim(),
        String(description).trim(),
        String(address).trim(),
        String(area).trim(),
        latitude !== null && latitude !== '' ? Number(latitude) : null,
        longitude !== null && longitude !== '' ? Number(longitude) : null,
        vehicle_type,
        Number(hourly_rate),
        Number(daily_rate),
        JSON.stringify(nextAmenities),
        nextPrimaryImage,
        JSON.stringify(nextImageUrls.length ? nextImageUrls : [nextPrimaryImage]),
        normFrom,
        normTo,
        is_active ? 1 : 0,
        garageId,
      ]
    );

    const [updated] = await query('SELECT * FROM garages WHERE id = ?', [garageId]);
    res.json({
      message: 'Listing updated successfully.',
      garage: formatGarageRow(updated),
    });
  })
);

/**
 * PATCH /api/garages/:id/availability
 * Quick toggle for Active/Inactive status and available time window.
 */
router.patch(
  '/:id/availability',
  authenticate,
  asyncHandler(async (req, res) => {
    const garageId = Number(req.params.id);
    const existing = await query('SELECT * FROM garages WHERE id = ?', [garageId]);
    if (!existing.length) {
      throw new AppError('Garage listing not found.', 404);
    }

    const current = existing[0];
    if (current.host_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('You can only update your own listings.', 403);
    }

    const nextActive = req.body.is_active !== undefined ? (req.body.is_active ? 1 : 0) : current.is_active;
    const rawFrom = req.body.available_from || current.available_from;
    const rawTo = req.body.available_to || current.available_to;
    const normFrom = String(rawFrom).length === 5 ? `${rawFrom}:00` : rawFrom;
    const normTo = String(rawTo).length === 5 ? `${rawTo}:00` : rawTo;

    await query(
      'UPDATE garages SET is_active = ?, available_from = ?, available_to = ? WHERE id = ?',
      [nextActive, normFrom, normTo, garageId]
    );

    const [updated] = await query('SELECT * FROM garages WHERE id = ?', [garageId]);
    res.json({
      message: 'Availability updated.',
      garage: formatGarageRow(updated),
    });
  })
);

/**
 * DELETE /api/garages/:id
 * Delete a listing (host owner or admin).
 */
router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const garageId = Number(req.params.id);
    const existing = await query('SELECT id, host_id FROM garages WHERE id = ?', [garageId]);
    if (!existing.length) {
      throw new AppError('Garage listing not found.', 404);
    }

    if (existing[0].host_id !== req.user.id && req.user.role !== 'admin') {
      throw new AppError('You can only delete your own listings.', 403);
    }

    await query('DELETE FROM garages WHERE id = ?', [garageId]);
    res.json({ message: 'Listing deleted successfully.' });
  })
);

module.exports = router;
