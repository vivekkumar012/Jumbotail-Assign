/**
 * Unit Tests: Shipping Calculator Service
 * Tests the core business logic for shipping cost calculations.
 */

import {
  calculateShippingCharge,
  getTransportStrategy,
  TRANSPORT_MODES,
} from '../src/services/shippingCalculator.js';
import { calculateDistanceKm } from '../src/utils/distanceCalculator.js';

// ── Distance Calculator Tests ─────────────────────────────────────────────────
describe('calculateDistanceKm (Haversine)', () => {
  test('should return 0 for same coordinates', () => {
    const coord = { lat: 12.99999, lng: 37.923273 };
    expect(calculateDistanceKm(coord, coord)).toBe(0);
  });

  test('should calculate a non-zero distance for different coordinates', () => {
    const blr    = { lat: 12.99999, lng: 37.923273 };
    const mumbai = { lat: 19.076,   lng: 72.877 };
    const dist = calculateDistanceKm(blr, mumbai);
    expect(dist).toBeGreaterThan(0);
  });

  test('should return a number rounded to max 2 decimal places', () => {
    const a = { lat: 11.232, lng: 23.445495 };
    const b = { lat: 17.232, lng: 33.445495 };
    const dist = calculateDistanceKm(a, b);
    expect(typeof dist).toBe('number');
    expect(dist.toString()).toMatch(/^\d+(\.\d{1,2})?$/);
  });
});

// ── Transport Strategy Tests ──────────────────────────────────────────────────
describe('getTransportStrategy', () => {
  test('should select MiniVan for distance < 100 km', () => {
    const strategy = getTransportStrategy(50);
    expect(strategy.getModeName()).toBe(TRANSPORT_MODES.MINI_VAN);
    expect(strategy.getRatePerKmPerKg()).toBe(3);
  });

  test('should select MiniVan for exactly 99 km', () => {
    const strategy = getTransportStrategy(99);
    expect(strategy.getModeName()).toBe(TRANSPORT_MODES.MINI_VAN);
  });

  test('should select Truck for distance >= 100 km and < 500 km', () => {
    const strategy = getTransportStrategy(300);
    expect(strategy.getModeName()).toBe(TRANSPORT_MODES.TRUCK);
    expect(strategy.getRatePerKmPerKg()).toBe(2);
  });

  test('should select Truck for exactly 100 km', () => {
    const strategy = getTransportStrategy(100);
    expect(strategy.getModeName()).toBe(TRANSPORT_MODES.TRUCK);
  });

  test('should select Aeroplane for distance >= 500 km', () => {
    const strategy = getTransportStrategy(500);
    expect(strategy.getModeName()).toBe(TRANSPORT_MODES.AEROPLANE);
    expect(strategy.getRatePerKmPerKg()).toBe(1);
  });

  test('should select Aeroplane for very long distance', () => {
    const strategy = getTransportStrategy(2000);
    expect(strategy.getModeName()).toBe(TRANSPORT_MODES.AEROPLANE);
  });
});

// ── Shipping Charge Calculation Tests ────────────────────────────────────────
describe('calculateShippingCharge', () => {
  const warehouseLoc = { lat: 12.99999, lng: 37.923273 };
  const customerLoc  = { lat: 11.232,   lng: 23.445495 };

  test('standard delivery should include Rs 10 courier charge with no express fee', () => {
    const result = calculateShippingCharge(warehouseLoc, customerLoc, 1, 'standard');
    expect(result.breakdown.courierCharge).toBe(10);
    expect(result.breakdown.expressCharge).toBe(0);
  });

  test('express delivery should have Rs 1.2/kg extra charge', () => {
    const weightKg = 10;
    const result = calculateShippingCharge(warehouseLoc, customerLoc, weightKg, 'express');
    expect(result.breakdown.expressCharge).toBe(1.2 * weightKg);
  });

  test('express should cost more than standard for same route', () => {
    const std = calculateShippingCharge(warehouseLoc, customerLoc, 5, 'standard');
    const exp = calculateShippingCharge(warehouseLoc, customerLoc, 5, 'express');
    expect(exp.shippingCharge).toBeGreaterThan(std.shippingCharge);
  });

  test('heavier product should cost more to ship', () => {
    const light = calculateShippingCharge(warehouseLoc, customerLoc, 1,  'standard');
    const heavy = calculateShippingCharge(warehouseLoc, customerLoc, 25, 'standard');
    expect(heavy.shippingCharge).toBeGreaterThan(light.shippingCharge);
  });

  test('should throw error for invalid delivery speed', () => {
    expect(() => {
      calculateShippingCharge(warehouseLoc, customerLoc, 1, 'rocket');
    }).toThrow(/Invalid delivery speed/);
  });

  test('should return shippingCharge as a positive number', () => {
    const result = calculateShippingCharge(warehouseLoc, customerLoc, 0.5, 'standard');
    expect(typeof result.shippingCharge).toBe('number');
    expect(result.shippingCharge).toBeGreaterThan(0);
  });

  test('base cost formula: rate * distance * weight should match breakdown', () => {
    const result = calculateShippingCharge(warehouseLoc, customerLoc, 2, 'standard');
    const expectedBase = result.breakdown.ratePerKmPerKg * result.distanceKm * 2;
    expect(result.breakdown.baseShippingCost).toBeCloseTo(expectedBase, 1);
  });
});