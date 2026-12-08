const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

/**
 * Registers the appointment-booked listener once at server startup.
 * Simulates an asynchronous 2-second SMS reminder without blocking HTTP responses.
 */
const registerReminderListener = () => {
  if (isRegistered) {
    return;
  }

  appointmentEvents.on('appointment-booked', (payload) => {
    try {
      const { appointmentNo, doctorName, date, timeSlot } = payload || {};
      const startTime = new Date().toISOString();

      console.log(
        `[REMINDER] start | ${startTime} | Appointment: ${appointmentNo} | Doctor: ${doctorName} | Date: ${date} | Slot: ${timeSlot}`
      );

      setTimeout(() => {
        try {
          const doneTime = new Date().toISOString();
          console.log(
            `[REMINDER] done  | ${doneTime} | SMS reminder sent for ${appointmentNo} (${doctorName}, ${date} at ${timeSlot})`
          );
        } catch (timerErr) {
          console.error('[REMINDER] timer error:', timerErr.message);
        }
      }, 2000);
    } catch (err) {
      console.error('[REMINDER] listener error:', err.message);
    }
  });

  isRegistered = true;
};

module.exports = registerReminderListener;
