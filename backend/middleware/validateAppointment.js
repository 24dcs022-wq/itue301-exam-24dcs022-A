const mongoose = require('mongoose');
const { ALLOWED_TIME_SLOTS, ALLOWED_VISIT_TYPES } = require('../utils/constants');

/**
 * Parses a date string into a midnight UTC Date object.
 * Supports YYYY-MM-DD and full ISO date strings.
 */
const parseMidnightUtcDate = (rawDate) => {
  if (!rawDate || typeof rawDate !== 'string') {
    return null;
  }

  const trimmed = rawDate.trim();
  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (!ymdMatch) {
    return null;
  }

  const year = Number(ymdMatch[1]);
  const month = Number(ymdMatch[2]);
  const day = Number(ymdMatch[3]);

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (
    Number.isNaN(utcDate.getTime()) ||
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return null;
  }

  return utcDate;
};

/**
 * Validates appointment booking payload before database queries run.
 */
const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body;

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid doctorId.',
    });
  }

  const appointmentDate = parseMidnightUtcDate(date);
  if (!appointmentDate) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid appointment date (YYYY-MM-DD).',
    });
  }

  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  if (appointmentDate < todayUtc) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid time slot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  if (!ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid visit type. Allowed types: ${ALLOWED_VISIT_TYPES.join(', ')}.`,
    });
  }

  // Pass normalized midnight UTC date and visitType to the controller
  req.normalizedAppointment = {
    doctorId,
    date: appointmentDate,
    timeSlot,
    visitType,
  };

  return next();
};

module.exports = validateAppointment;
