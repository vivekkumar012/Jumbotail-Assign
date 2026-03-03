import Warehouse from '../models/Warehouse.js';
import Customer from '../models/Customer.js';
import Product from '../models/Product.js';
import { calculateShippingCharge, DELIVERY_SPEEDS } from '../services/shippingCalculator.js';
import { getNearestWarehouse } from '../services/warehouseService.js';
import * as cacheService from '../services/cacheService.js';

/**
 * Controller: GET /api/v1/shipping-charge
 *
 * Returns shipping charge from a specific warehouse to a customer.
 * Query params: warehouseId, customerId, productId, deliverySpeed
 *
 * Note: productId is required to know the weight of the product.
 */
export const getShippingCharge = async (req, res, next) => {
  try {
    const { warehouseId, customerId, productId, deliverySpeed } = req.query;

    // ── Validate required params ──────────────────────────────────────────────
    const missing = [];
    if (!warehouseId)  missing.push('warehouseId');
    if (!customerId)   missing.push('customerId');
    if (!productId)    missing.push('productId');
    if (!deliverySpeed) missing.push('deliverySpeed');

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required query parameters: ${missing.join(', ')}`,
      });
    }

    // ── Validate delivery speed value ─────────────────────────────────────────
    const validSpeeds = Object.values(DELIVERY_SPEEDS);
    if (!validSpeeds.includes(deliverySpeed.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid deliverySpeed: "${deliverySpeed}". Allowed values: ${validSpeeds.join(', ')}`,
      });
    }

    // ── Check cache ───────────────────────────────────────────────────────────
    const cacheKey = `shipping_charge:${warehouseId}:${customerId}:${productId}:${deliverySpeed}`;
    const cached = cacheService.get(cacheKey);
    if (cached) {
      console.log(`[CACHE HIT] ${cacheKey}`);
      return res.status(200).json({ success: true, cached: true, data: cached });
    }

    // ── Fetch warehouse ───────────────────────────────────────────────────────
    const warehouse = await Warehouse.findOne({ warehouseId, isOperational: true });
    if (!warehouse) {
      return res.status(404).json({
        success: false,
        message: `Warehouse not found or not operational: ${warehouseId}`,
      });
    }

    // ── Fetch customer ────────────────────────────────────────────────────────
    const customer = await Customer.findOne({ customerId, isActive: true });
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: `Customer not found: ${customerId}`,
      });
    }

    // ── Fetch product (to get weight) ─────────────────────────────────────────
    const product = await Product.findOne({ productId, isActive: true });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product not found: ${productId}`,
      });
    }

    // ── Calculate shipping charge ─────────────────────────────────────────────
    const result = calculateShippingCharge(
      { lat: warehouse.location.lat, lng: warehouse.location.lng },
      { lat: customer.location.lat,  lng: customer.location.lng },
      product.attributes.weightKg,
      deliverySpeed
    );

    const responseData = {
      shippingCharge: result.shippingCharge,
      distanceKm:     result.distanceKm,
      transportMode:  result.transportMode,
      breakdown:      result.breakdown,
    };

    cacheService.set(cacheKey, responseData);
    return res.status(200).json({ success: true, data: responseData });

  } catch (error) {
    next(error);
  }
};

/**
 * Controller: POST /api/v1/shipping-charge/calculate
 *
 * All-in-one: finds nearest warehouse for seller, then calculates shipping to customer.
 * Body: { sellerId, customerId, productId, deliverySpeed }
 */
export const calculateFullShippingCharge = async (req, res, next) => {
  try {
    const { sellerId, customerId, productId, deliverySpeed } = req.body;

    // ── Validate required fields ──────────────────────────────────────────────
    const missing = [];
    if (!sellerId)      missing.push('sellerId');
    if (!customerId)    missing.push('customerId');
    if (!productId)     missing.push('productId');
    if (!deliverySpeed) missing.push('deliverySpeed');

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(', ')}`,
      });
    }

    // ── Validate delivery speed ───────────────────────────────────────────────
    const validSpeeds = Object.values(DELIVERY_SPEEDS);
    if (!validSpeeds.includes(deliverySpeed.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid deliverySpeed: "${deliverySpeed}". Allowed values: ${validSpeeds.join(', ')}`,
      });
    }

    // ── Check cache ───────────────────────────────────────────────────────────
    const cacheKey = `full_charge:${sellerId}:${customerId}:${productId}:${deliverySpeed}`;
    const cached = cacheService.get(cacheKey);
    if (cached) {
      console.log(`[CACHE HIT] ${cacheKey}`);
      return res.status(200).json({ success: true, cached: true, data: cached });
    }

    // ── Fetch customer ────────────────────────────────────────────────────────
    const customer = await Customer.findOne({ customerId, isActive: true });
    if (!customer) {
      return res.status(404).json({
        success: false,
        message: `Customer not found: ${customerId}`,
      });
    }

    // ── Step 1: Get nearest warehouse for seller + product ────────────────────
    const { warehouse, product } = await getNearestWarehouse(sellerId, productId);

    // ── Step 2: Calculate shipping charge from warehouse to customer ──────────
    const result = calculateShippingCharge(
      { lat: warehouse.location.lat, lng: warehouse.location.lng },
      { lat: customer.location.lat,  lng: customer.location.lng },
      product.attributes.weightKg,
      deliverySpeed
    );

    const responseData = {
      shippingCharge: result.shippingCharge,
      distanceKm:     result.distanceKm,
      transportMode:  result.transportMode,
      breakdown:      result.breakdown,
      nearestWarehouse: {
        warehouseId:       warehouse.warehouseId,
        warehouseName:     warehouse.name,
        warehouseLocation: {
          lat: warehouse.location.lat,
          lng: warehouse.location.lng,
        },
      },
      product: {
        productId: product.productId,
        name:      product.name,
        weightKg:  product.attributes.weightKg,
      },
    };

    cacheService.set(cacheKey, responseData);
    return res.status(200).json({ success: true, data: responseData });

  } catch (error) {
    next(error);
  }
};