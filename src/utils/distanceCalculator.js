/**
 * Utility: Distance Calculator using Haversine Formula
 * Calculates the straight-line distance between two GPS coordinates in KM.
 *
 * The Haversine formula accounts for Earth's curvature, giving accurate
 * distances even for points far apart.
 */

const EARTH_RADIUS_KM = 6371;

/**
 * Converts degrees to radians.
 * @param {number} degrees
 * @returns {number} radians
 */
const toRadians = (degrees) => (degrees * Math.PI) / 180;

/**
 * Calculates distance between two coordinates using Haversine formula.
 * @param {Object} coord1 - { lat, lng }
 * @param {Object} coord2 - { lat, lng }
 * @returns {number} distance in kilometers (rounded to 2 decimal places)
 */
export const calculateDistanceKm = (coord1, coord2) => {
  const lat1 = toRadians(coord1.lat);
  const lat2 = toRadians(coord2.lat);
  const deltaLat = toRadians(coord2.lat - coord1.lat);
  const deltaLng = toRadians(coord2.lng - coord1.lng);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) *
    Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanceKm = EARTH_RADIUS_KM * c;

  return Math.round(distanceKm * 100) / 100; // round to 2 decimal places
};