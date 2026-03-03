import Warehouse from '../models/Warehouse.js';
import Seller from '../models/Seller.js';
import Product from '../models/Product.js';
import { calculateDistanceKm } from '../utils/distanceCalculator.js';
import * as cacheService from './cacheService.js';

/**
 * Warehouse Service
 * Handles logic for finding the nearest warehouse to a seller's location.
 */

/**
 * Finds the nearest operational warehouse to a given seller+product combination.
 *
 * Algorithm:
 * 1. Fetch seller and product from DB
 * 2. Fetch all operational warehouses
 * 3. Calculate distance from seller to each warehouse
 * 4. Return the warehouse with minimum distance
 *
 * @param {string} sellerId
 * @param {string} productId
 * @returns {Object} { warehouse, distanceKm, product, seller }
 */
export const getNearestWarehouse = async (sellerId, productId) => {
    // Check cache first (key = sellerId + productId)
    const cacheKey = `nearest_warehouse:${sellerId}:${productId}`;
    const cached = cacheService.get(cacheKey);
    if (cached) {
        console.log(`[CACHE HIT] ${cacheKey}`);
        return cached;
    }

    // 1. Fetch seller
    const seller = await Seller.findOne({ sellerId, isActive: true });
    if (!seller) {
        const error = new Error(`Seller not found with ID: ${sellerId}`);
        error.statusCode = 404;
        throw error;
    }

    // 2. Fetch product and verify it belongs to this seller
    const product = await Product.findOne({ productId, sellerId, isActive: true });
    if (!product) {
        const error = new Error(`Product not found with ID: ${productId} for seller: ${sellerId}`);
        error.statusCode = 404;
        throw error;
    }

    // 3. Fetch all operational warehouses
    const warehouses = await Warehouse.find({ isOperational: true });
    if (!warehouses || warehouses.length === 0) {
        const error = new Error('No operational warehouses found in the system');
        error.statusCode = 503;
        throw error;
    }

    // 4. Calculate distance from seller to each warehouse and find minimum
    let nearestWarehouse = null;
    let minDistance = Infinity;

    for (const warehouse of warehouses) {
        const distance = calculateDistanceKm(
            { lat: seller.location.lat, lng: seller.location.lng },
            { lat: warehouse.location.lat, lng: warehouse.location.lng }
        );

        if (distance < minDistance) {
            minDistance = distance;
            nearestWarehouse = warehouse;
        }
    }

    const result = { warehouse: nearestWarehouse, distanceKm: minDistance, product, seller };

    // Cache the result
    cacheService.set(cacheKey, result);
    console.log(`[CACHE SET] ${cacheKey}`);

    return result;
};