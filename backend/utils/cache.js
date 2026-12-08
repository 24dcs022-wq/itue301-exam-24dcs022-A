const NodeCache = require('node-cache');

const DOCTORS_CACHE_KEY = 'doctors:all';

// Shared cache instance with 60-second TTL
const appCache = new NodeCache({ stdTTL: 60 });

module.exports = {
  appCache,
  DOCTORS_CACHE_KEY,
};
