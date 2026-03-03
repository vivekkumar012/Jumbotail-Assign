import NodeCache from 'node-cache';

/**
 * Cache Service
 *
 * Uses node-cache (in-memory) to cache API responses.
 * Avoids repeated DB queries + distance calculations for same inputs.
 *
 * TTL is configurable via CACHE_TTL_SECONDS env variable (default: 5 minutes).
 */

const cache = new NodeCache({
    stdTTL: parseInt(process.env.CACHE_TTL_SECONDS) || 300, // default 5 mins
    checkperiod: 60,   // check for expired keys every 60 seconds
    useClones: false,  // don't clone objects (faster)
});

/**
 * Get a value from cache.
 * @param {string} key
 * @returns {any|null} cached value or null if not found
 */
export const get = (key) => {
    const value = cache.get(key);
    return value !== undefined ? value : null;
};

/**
 * Set a value in cache.
 * @param {string} key
 * @param {any} value
 * @param {number} [ttl] - optional TTL override in seconds
 */
export const set = (key, value, ttl) => {
    if (ttl) {
        cache.set(key, value, ttl);
    } else {
        cache.set(key, value);
    }
};

/**
 * Delete a key from cache.
 * @param {string} key
 */
export const del = (key) => {
    cache.del(key);
};

/**
 * Clear all cache entries.
 */
export const flush = () => {
    cache.flushAll();
};

/**
 * Get cache stats (useful for debugging/monitoring).
 */
export const getStats = () => cache.getStats();