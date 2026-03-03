import 'dotenv/config';
import express from 'express';
import connectDB from './src/config/db.js';
import warehouseRoutes from './src/routes/warehouseRoutes.js';
import shippingRoutes from './src/routes/shippingRoutes.js';
import { errorHandler, notFoundHandler } from './src/middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

// Middleware 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'Kirana B2B Shipping API is running',
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/v1/warehouse', warehouseRoutes);
app.use('/api/v1/shipping-charge', shippingRoutes);

//  Error Handling (must be LAST)
app.use(notFoundHandler);
app.use(errorHandler);


// Only listen when this file is run directly (not when imported by tests)
import { fileURLToPath } from 'url';
const isMain = process.argv[1] === fileURLToPath(import.meta.url);

if (isMain) {
  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📦 Environment: ${process.env.NODE_ENV}`);
  });
}

export default app; // export for testing