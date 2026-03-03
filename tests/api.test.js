/**
 * Integration Tests: All 3 Shipping APIs
 * Uses mongodb-memory-server so no real MongoDB needed to run tests.
 */

import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod;
let app;

// ── Setup: Start in-memory MongoDB before tests ───────────────────────────────
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongod.getUri();
  process.env.NODE_ENV = 'test';

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  // Dynamic import so env vars are set before module loads
  const serverModule = await import('../server.js');
  app = serverModule.default;

  await mongoose.connect(process.env.MONGODB_URI);
  await seedTestData();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

// ── Seed test data ────────────────────────────────────────────────────────────
const seedTestData = async () => {
  const { default: Warehouse } = await import('../src/models/Warehouse.js');
  const { default: Seller }    = await import('../src/models/Seller.js');
  const { default: Product }   = await import('../src/models/Product.js');
  const { default: Customer }  = await import('../src/models/Customer.js');

  await Warehouse.deleteMany({});
  await Seller.deleteMany({});
  await Product.deleteMany({});
  await Customer.deleteMany({});

  await Warehouse.insertMany([
    {
      warehouseId: 'WH-001',
      name: 'BLR_Warehouse',
      location: { lat: 12.99999, lng: 37.923273 },
      address: { city: 'Bangalore', state: 'Karnataka', pincode: '560001' },
      isOperational: true,
    },
    {
      warehouseId: 'WH-002',
      name: 'MUMB_Warehouse',
      location: { lat: 11.99999, lng: 27.923273 },
      address: { city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
      isOperational: true,
    },
  ]);

  await Seller.create({
    sellerId: 'SEL-001',
    companyName: 'Nestle India Ltd',
    contactPerson: 'Ramesh Kumar',
    phone: '9800000001',
    location: { lat: 12.5, lng: 35.5 },
    address: { city: 'Bangalore', state: 'Karnataka', pincode: '560010' },
    gstNumber: '29AABCN1234K1ZX',
    isActive: true,
  });

  await Product.create({
    productId: 'PROD-001',
    sellerId: 'SEL-001',
    name: 'Maggi 500g Packet',
    category: 'snacks',
    sellingPrice: 10,
    attributes: {
      weightKg: 0.5,
      dimensionCm: { length: 10, width: 10, height: 10 },
    },
    isActive: true,
  });

  await Customer.create({
    customerId: 'CUST-123',
    storeName: 'Shree Kirana Store',
    ownerName: 'Shree Ramnath',
    phone: '9847000001',
    location: { lat: 11.232, lng: 23.445495 },
    address: { city: 'Mysore', state: 'Karnataka', pincode: '570001' },
    isActive: true,
  });
};

// ── API 1: GET /api/v1/warehouse/nearest ──────────────────────────────────────
describe('GET /api/v1/warehouse/nearest', () => {
  test('returns 200 with nearest warehouse for valid sellerId & productId', async () => {
    const res = await request(app)
      .get('/api/v1/warehouse/nearest')
      .query({ sellerId: 'SEL-001', productId: 'PROD-001' });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('warehouseId');
    expect(res.body.data).toHaveProperty('warehouseLocation');
    expect(res.body.data.warehouseLocation).toHaveProperty('lat');
    expect(res.body.data.warehouseLocation).toHaveProperty('lng');
  });

  test('returns 400 when sellerId is missing', async () => {
    const res = await request(app)
      .get('/api/v1/warehouse/nearest')
      .query({ productId: 'PROD-001' });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/sellerId/);
  });

  test('returns 400 when productId is missing', async () => {
    const res = await request(app)
      .get('/api/v1/warehouse/nearest')
      .query({ sellerId: 'SEL-001' });

    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('returns 404 for non-existent seller', async () => {
    const res = await request(app)
      .get('/api/v1/warehouse/nearest')
      .query({ sellerId: 'FAKE-999', productId: 'PROD-001' });

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('returns 404 for non-existent product', async () => {
    const res = await request(app)
      .get('/api/v1/warehouse/nearest')
      .query({ sellerId: 'SEL-001', productId: 'FAKE-999' });

    expect(res.statusCode).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

// ── API 2: GET /api/v1/shipping-charge ───────────────────────────────────────
describe('GET /api/v1/shipping-charge', () => {
  test('returns 200 with shipping charge for valid params (standard)', async () => {
    const res = await request(app)
      .get('/api/v1/shipping-charge')
      .query({
        warehouseId:   'WH-001',
        customerId:    'CUST-123',
        productId:     'PROD-001',
        deliverySpeed: 'standard',
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('shippingCharge');
    expect(typeof res.body.data.shippingCharge).toBe('number');
    expect(res.body.data.shippingCharge).toBeGreaterThan(0);
  });

  test('express delivery costs more than standard', async () => {
    const base = { warehouseId: 'WH-001', customerId: 'CUST-123', productId: 'PROD-001' };

    const stdRes = await request(app).get('/api/v1/shipping-charge').query({ ...base, deliverySpeed: 'standard' });
    const expRes = await request(app).get('/api/v1/shipping-charge').query({ ...base, deliverySpeed: 'express' });

    expect(expRes.body.data.shippingCharge).toBeGreaterThan(stdRes.body.data.shippingCharge);
  });

  test('returns 400 when deliverySpeed is missing', async () => {
    const res = await request(app).get('/api/v1/shipping-charge').query({
      warehouseId: 'WH-001', customerId: 'CUST-123', productId: 'PROD-001',
    });
    expect(res.statusCode).toBe(400);
  });

  test('returns 400 for invalid deliverySpeed value', async () => {
    const res = await request(app).get('/api/v1/shipping-charge').query({
      warehouseId: 'WH-001', customerId: 'CUST-123', productId: 'PROD-001', deliverySpeed: 'rocket',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/Invalid deliverySpeed/);
  });

  test('returns 404 for non-existent warehouse', async () => {
    const res = await request(app).get('/api/v1/shipping-charge').query({
      warehouseId: 'FAKE-WH', customerId: 'CUST-123', productId: 'PROD-001', deliverySpeed: 'standard',
    });
    expect(res.statusCode).toBe(404);
  });
});

// ── API 3: POST /api/v1/shipping-charge/calculate ────────────────────────────
describe('POST /api/v1/shipping-charge/calculate', () => {
  test('returns 200 with charge and nearest warehouse info', async () => {
    const res = await request(app)
      .post('/api/v1/shipping-charge/calculate')
      .send({
        sellerId:      'SEL-001',
        customerId:    'CUST-123',
        productId:     'PROD-001',
        deliverySpeed: 'express',
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('shippingCharge');
    expect(res.body.data).toHaveProperty('nearestWarehouse');
    expect(res.body.data.nearestWarehouse).toHaveProperty('warehouseId');
  });

  test('returns 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/v1/shipping-charge/calculate')
      .send({ sellerId: 'SEL-001' });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toMatch(/customerId|productId|deliverySpeed/);
  });

  test('returns 404 for non-existent customer', async () => {
    const res = await request(app)
      .post('/api/v1/shipping-charge/calculate')
      .send({
        sellerId: 'SEL-001', customerId: 'FAKE-CUST', productId: 'PROD-001', deliverySpeed: 'standard',
      });
    expect(res.statusCode).toBe(404);
  });
});

// ── Health check ──────────────────────────────────────────────────────────────
describe('GET /health', () => {
  test('returns 200 with status OK', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('OK');
  });
});

describe('Unknown route', () => {
  test('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/v999/unknown');
    expect(res.statusCode).toBe(404);
  });
});