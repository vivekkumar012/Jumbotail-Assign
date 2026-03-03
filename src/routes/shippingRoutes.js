import { Router } from 'express';
import { getShippingCharge, calculateFullShippingCharge } from '../controllers/shippingController.js';

const router = Router();

/**
 * Shipping Charge Routes
 */

// GET /api/v1/shipping-charge?warehouseId=xxx&customerId=yyy&productId=zzz&deliverySpeed=standard
router.get('/', getShippingCharge);

// POST /api/v1/shipping-charge/calculate
// Body: { sellerId, customerId, productId, deliverySpeed }
router.post('/calculate', calculateFullShippingCharge);

export default router;