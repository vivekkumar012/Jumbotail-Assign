import { Router } from 'express';
import { getNearestWarehouseController } from '../controllers/warehouseController.js';

const router = Router();

/**
 * Warehouse Routes
 */

// GET /api/v1/warehouse/nearest?sellerId=xxx&productId=yyy
router.get('/nearest', getNearestWarehouseController);

export default router;