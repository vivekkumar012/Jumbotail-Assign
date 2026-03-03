/**
 * Shipping Calculator Service
 *
 * Implements the Strategy Design Pattern for transport modes.
 * Each transport mode (Aeroplane, Truck, MiniVan) is a separate strategy,
 * making it easy to add new modes without changing existing code (Open/Closed Principle).
 *
 * Shipping Cost Formula:
 * - Base: rate (Rs/km/kg) × distance (km) × weight (kg)
 * - Standard: Rs 10 courier charge + base cost
 * - Express:  Rs 10 courier charge + Rs 1.2/kg extra + base cost
 */

import { calculateDistanceKm } from '../utils/distanceCalculator.js';

// ─── Transport Mode Constants ────────────────────────────────────────────────

export const TRANSPORT_MODES = {
    AEROPLANE: 'aeroplane',
    TRUCK: 'truck',
    MINI_VAN: 'mini_van',
};

export const DELIVERY_SPEEDS = {
    STANDARD: 'standard',
    EXPRESS: 'express',
};

// ─── Strategy Pattern: Transport Mode Strategies ─────────────────────────────

/**
 * Base Strategy class (for documentation/extensibility)
 */
class TransportStrategy {
    getRatePerKmPerKg() {
        throw new Error('getRatePerKmPerKg() must be implemented');
    }
    getModeName() {
        throw new Error('getModeName() must be implemented');
    }
}

class AeroplaneStrategy extends TransportStrategy {
    getRatePerKmPerKg() { return 1; }    // Rs 1 per km per kg
    getModeName() { return TRANSPORT_MODES.AEROPLANE; }
}

class TruckStrategy extends TransportStrategy {
    getRatePerKmPerKg() { return 2; }    // Rs 2 per km per kg
    getModeName() { return TRANSPORT_MODES.TRUCK; }
}

class MiniVanStrategy extends TransportStrategy {
    getRatePerKmPerKg() { return 3; }    // Rs 3 per km per kg
    getModeName() { return TRANSPORT_MODES.MINI_VAN; }
}

// ─── Transport Mode Selector (Factory Pattern) ───────────────────────────────

/**
 * Returns the correct transport strategy based on distance.
 * @param {number} distanceKm
 * @returns {TransportStrategy}
 */
export const getTransportStrategy = (distanceKm) => {
    if (distanceKm >= 500) return new AeroplaneStrategy();
    if (distanceKm >= 100) return new TruckStrategy();
    return new MiniVanStrategy();
};

// ─── Delivery Speed Charges ───────────────────────────────────────────────────

const STANDARD_COURIER_CHARGE = 10;     // Rs flat charge for all orders
const EXPRESS_EXTRA_PER_KG = 1.2;    // Rs 1.2 per kg extra for express

/**
 * Calculates the extra charge for delivery speed.
 * @param {string} deliverySpeed - 'standard' or 'express'
 * @param {number} weightKg
 * @returns {number} extra charge in Rs
 */
const getDeliverySpeedCharge = (deliverySpeed, weightKg) => {
    if (deliverySpeed === DELIVERY_SPEEDS.EXPRESS) {
        return EXPRESS_EXTRA_PER_KG * weightKg;
    }
    return 0; // No extra charge for standard
};

// ─── Main Shipping Calculation ────────────────────────────────────────────────

/**
 * Calculates the total shipping charge.
 *
 * @param {Object} warehouseLocation - { lat, lng }
 * @param {Object} customerLocation  - { lat, lng }
 * @param {number} weightKg          - Product weight in KG
 * @param {string} deliverySpeed     - 'standard' or 'express'
 * @returns {Object} { shippingCharge, distanceKm, transportMode, breakdown }
 */
export const calculateShippingCharge = (warehouseLocation, customerLocation, weightKg, deliverySpeed) => {
    // 1. Validate delivery speed
    const normalizedSpeed = deliverySpeed?.toLowerCase();
    if (!Object.values(DELIVERY_SPEEDS).includes(normalizedSpeed)) {
        throw new Error(`Invalid delivery speed: "${deliverySpeed}". Use "standard" or "express".`);
    }

    // 2. Calculate distance using Haversine formula
    const distanceKm = calculateDistanceKm(warehouseLocation, customerLocation);

    // 3. Pick transport strategy based on distance
    const transportStrategy = getTransportStrategy(distanceKm);
    const ratePerKmPerKg = transportStrategy.getRatePerKmPerKg();
    const transportMode = transportStrategy.getModeName();

    // 4. Calculate base shipping cost
    const baseShippingCost = ratePerKmPerKg * distanceKm * weightKg;

    // 5. Add delivery speed surcharge
    const speedSurcharge = getDeliverySpeedCharge(normalizedSpeed, weightKg);

    // 6. Add flat courier charge
    const totalCharge = STANDARD_COURIER_CHARGE + baseShippingCost + speedSurcharge;

    return {
        shippingCharge: Math.round(totalCharge * 100) / 100,
        distanceKm,
        transportMode,
        // Detailed breakdown for transparency
        breakdown: {
            courierCharge: STANDARD_COURIER_CHARGE,
            baseShippingCost: Math.round(baseShippingCost * 100) / 100,
            expressCharge: Math.round(speedSurcharge * 100) / 100,
            ratePerKmPerKg,
            weightKg,
            deliverySpeed: normalizedSpeed,
        },
    };
};