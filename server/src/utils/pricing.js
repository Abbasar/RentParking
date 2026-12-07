const { AppError } = require('../middleware/errorHandler');

/**
 * Parse a datetime string (YYYY-MM-DD HH:MM:SS or ISO 8601) into a Date and MySQL DATETIME string.
 */
function parseDateTime(input, fieldName = 'date/time') {
  if (!input || typeof input !== 'string') {
    throw new AppError(`Invalid ${fieldName}.`, 400);
  }
  const normalized = input.trim().replace('T', ' ');
  const match = normalized.match(/^(\d{4}-\d{2}-\d{2})\s(\d{2}:\d{2})(?::(\d{2}))?/);
  if (!match) {
    throw new AppError(`Invalid ${fieldName} format. Expected YYYY-MM-DD HH:MM.`, 400);
  }
  const datePart = match[1];
  const timePart = `${match[2]}:${match[3] || '00'}`;
  const mysqlStr = `${datePart} ${timePart}`;
  const dateObj = new Date(`${datePart}T${timePart}`);
  if (Number.isNaN(dateObj.getTime())) {
    throw new AppError(`Invalid ${fieldName} value.`, 400);
  }
  return { dateObj, mysqlStr, datePart, timePart };
}

/**
 * Convert HH:MM or HH:MM:SS to minutes from midnight.
 */
function timeToMinutes(timeStr) {
  const parts = String(timeStr || '00:00:00').split(':').map(Number);
  return (parts[0] || 0) * 60 + (parts[1] || 0);
}

/**
 * Validate whether a booking window fits within a garage's daily operating window.
 * If the garage is open 24/7 (00:00 to 23:59), any time is valid.
 */
function isWithinSchedule(startParsed, endParsed, availableFrom, availableTo) {
  const openMin = timeToMinutes(availableFrom);
  const closeMin = timeToMinutes(availableTo);

  // 24-hour listing
  if (openMin === 0 && closeMin >= 23 * 60 + 59) {
    return true;
  }

  // Only enforce strict daily window checks for same-day bookings
  if (startParsed.datePart === endParsed.datePart) {
    const startMin = timeToMinutes(startParsed.timePart);
    const endMin = timeToMinutes(endParsed.timePart);
    return startMin >= openMin && endMin <= closeMin;
  }

  return true;
}

/**
 * Calculate booking duration and optimal price using hourly & daily rates.
 */
function calculateBookingPrice(startDateObj, endDateObj, hourlyRate, dailyRate) {
  const diffMs = endDateObj.getTime() - startDateObj.getTime();
  if (diffMs <= 0) {
    throw new AppError('End time must be after start time.', 400);
  }

  const rawHours = diffMs / (1000 * 60 * 60);
  if (rawHours < 0.5) {
    throw new AppError('Minimum booking duration is 30 minutes.', 400);
  }

  const totalHours = Math.round(rawHours * 100) / 100;
  const hRate = Number(hourlyRate);
  const dRate = Number(dailyRate);

  const fullDays = Math.floor(totalHours / 24);
  const remainingHours = Math.round((totalHours - fullDays * 24) * 100) / 100;

  const remainingHourlyCost = remainingHours * hRate;
  const cappedRemainingCost = remainingHours > 0 ? Math.min(remainingHourlyCost, dRate) : 0;
  const dailyCapped = remainingHours > 0 && remainingHourlyCost >= dRate;

  const totalPrice = Math.round((fullDays * dRate + cappedRemainingCost) * 100) / 100;

  let rateType = 'hourly';
  if (fullDays > 0 && remainingHours === 0) {
    rateType = 'daily';
  } else if (fullDays > 0 || dailyCapped) {
    rateType = fullDays === 0 && dailyCapped ? 'daily_cap' : 'mixed';
  }

  return {
    totalHours,
    totalPrice,
    fullDays,
    remainingHours,
    rateType,
    hourlyRate: hRate,
    dailyRate: dRate,
  };
}

/**
 * Safely parse JSON columns from MySQL (handles both pre-parsed arrays and JSON strings).
 */
function parseJsonArray(val, fallback = []) {
  if (Array.isArray(val)) return val;
  if (typeof val === 'string') {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

module.exports = {
  parseDateTime,
  timeToMinutes,
  isWithinSchedule,
  calculateBookingPrice,
  parseJsonArray,
};
