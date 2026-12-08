const Doctor = require('../models/Doctor');
const { appCache, DOCTORS_CACHE_KEY } = require('../utils/cache');

/**
 * GET /api/v1/doctors
 * Public endpoint with 60s node-cache caching and X-Cache HIT/MISS header.
 */
const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = appCache.get(DOCTORS_CACHE_KEY);

    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        count: cachedDoctors.length,
        doctors: cachedDoctors,
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    appCache.set(DOCTORS_CACHE_KEY, doctors, 60);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      count: doctors.length,
      doctors,
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PATCH /api/v1/doctors/:id
 * Doctor-only endpoint to toggle availability and invalidate the doctors cache.
 */
const toggleDoctorAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    // Invalidate cached doctors list so next GET reflects updated availability
    appCache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: `Doctor availability set to ${doctor.isAvailable ? 'available' : 'unavailable'}.`,
      doctor,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getDoctors,
  toggleDoctorAvailability,
};
