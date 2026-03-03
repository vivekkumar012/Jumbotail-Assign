import { getNearestWarehouse } from '../services/warehouseService.js';

/**
 * Controller: GET /api/v1/warehouse/nearest
 *
 * Returns the nearest warehouse for a given seller and product.
 * Query params: sellerId, productId
 */
export const getNearestWarehouseController = async (req, res, next) => {
  try {
    const { sellerId, productId } = req.query;

    // Validate required parameters
    if (!sellerId || !sellerId.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Missing required query parameter: sellerId',
      });
    }

    if (!productId || !productId.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Missing required query parameter: productId',
      });
    }

    const { warehouse, distanceKm, product, seller } = await getNearestWarehouse(
      sellerId.trim(),
      productId.trim()
    );

    return res.status(200).json({
      success: true,
      data: {
        warehouseId: warehouse.warehouseId,
        warehouseName: warehouse.name,
        warehouseLocation: {
          lat: warehouse.location.lat,
          lng: warehouse.location.lng,
        },
        distanceFromSellerKm: distanceKm,
        seller: {
          sellerId: seller.sellerId,
          companyName: seller.companyName,
        },
        product: {
          productId: product.productId,
          name: product.name,
          weightKg: product.attributes.weightKg,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};