const EventEmitter = require('events');

class AppointmentEventEmitter extends EventEmitter {}

// Export one shared singleton instance across the backend
module.exports = new AppointmentEventEmitter();
