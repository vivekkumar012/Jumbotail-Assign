# 🛒 Kirana B2B Shipping Charge Estimator

A **Node.js + Express + MongoDB** REST API for calculating shipping charges in a B2B e-commerce marketplace serving Kirana stores.

---

## 📋 Prerequisites

Make sure you have these installed before running the project:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | v18+ | https://nodejs.org |
| MongoDB | v6+ | https://www.mongodb.com/try/download/community |

> ⚠️ **MongoDB must be running locally** before you start the server.
> - Windows: Search "Services" → Start "MongoDB"
> - Or run: `mongod` in a terminal

---

## 🚀 Setup & Run (Step by Step)

### Step 1 — Install Dependencies
```bash
npm install
```

### Step 2 — Configure Environment
Create a `.env` file in the root folder (already included):
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/kirana_shipping
NODE_ENV=development
CACHE_TTL_SECONDS=300
```

### Step 3 — Seed Sample Data
```bash
node seed.js
```
This creates sample Sellers, Products, Customers, and Warehouses in MongoDB.

### Step 4 — Start the Server
```bash
# Development (auto-restart on file change)
npm run dev

# OR Production
npm start
```

Server will start at: **http://localhost:3000**

### Step 5 — Run Tests
```bash
npm test
```

---

## 📡 API Endpoints

### Health Check
```
GET http://localhost:3000/health
```

---

### 1. Get Nearest Warehouse for a Seller

> Given a seller and product, returns the nearest warehouse where the seller should drop off the product.

```
GET /api/v1/warehouse/nearest?sellerId=SEL-001&productId=PROD-001
```

**Sample Response:**
```json
{
  "success": true,
  "data": {
    "warehouseId": "WH-001",
    "warehouseName": "BLR_Warehouse",
    "warehouseLocation": { "lat": 12.99999, "lng": 37.923273 },
    "distanceFromSellerKm": 245.3,
    "seller": { "sellerId": "SEL-001", "companyName": "Nestle India Ltd" },
    "product": { "productId": "PROD-001", "name": "Maggi 500g Packet", "weightKg": 0.5 }
  }
}
```

---

### 2. Get Shipping Charge from Warehouse to Customer

> Given a warehouse, customer, and product — returns the shipping charge.

```
GET /api/v1/shipping-charge?warehouseId=WH-001&customerId=CUST-123&productId=PROD-001&deliverySpeed=standard
```

**Query Parameters:**
| Parameter | Required | Values |
|-----------|----------|--------|
| warehouseId | ✅ | WH-001, WH-002, WH-003 |
| customerId | ✅ | CUST-123, CUST-124, CUST-125 |
| productId | ✅ | PROD-001, PROD-002, PROD-003 |
| deliverySpeed | ✅ | `standard` or `express` |

**Sample Response:**
```json
{
  "success": true,
  "data": {
    "shippingCharge": 150.00,
    "distanceKm": 782.4,
    "transportMode": "aeroplane",
    "breakdown": {
      "courierCharge": 10,
      "baseShippingCost": 140.0,
      "expressCharge": 0,
      "ratePerKmPerKg": 1,
      "weightKg": 0.5,
      "deliverySpeed": "standard"
    }
  }
}
```

---

### 3. Calculate Full Shipping Charge (Seller → Warehouse → Customer)

> All-in-one API: automatically finds the nearest warehouse for the seller, then calculates shipping to the customer.

```
POST /api/v1/shipping-charge/calculate
Content-Type: application/json
```

**Request Body:**
```json
{
  "sellerId": "SEL-001",
  "customerId": "CUST-123",
  "productId": "PROD-001",
  "deliverySpeed": "express"
}
```

**Sample Response:**
```json
{
  "success": true,
  "data": {
    "shippingCharge": 168.60,
    "distanceKm": 782.4,
    "transportMode": "aeroplane",
    "breakdown": {
      "courierCharge": 10,
      "baseShippingCost": 391.2,
      "expressCharge": 0.6,
      "ratePerKmPerKg": 1,
      "weightKg": 0.5,
      "deliverySpeed": "express"
    },
    "nearestWarehouse": {
      "warehouseId": "WH-001",
      "warehouseName": "BLR_Warehouse",
      "warehouseLocation": { "lat": 12.99999, "lng": 37.923273 }
    },
    "product": {
      "productId": "PROD-001",
      "name": "Maggi 500g Packet",
      "weightKg": 0.5
    }
  }
}
```

---

## 🗃️ Sample Data (after running seed.js)

### Sellers
| sellerId | Company |
|----------|---------|
| SEL-001 | Nestle India Ltd |
| SEL-002 | India Rice Mills |
| SEL-003 | Pure Sugar Co |

### Products
| productId | Name | Weight |
|-----------|------|--------|
| PROD-001 | Maggi 500g Packet | 0.5 kg |
| PROD-002 | Rice Bag 10Kg | 10 kg |
| PROD-003 | Sugar Bag 25kg | 25 kg |

### Customers (Kirana Stores)
| customerId | Store |
|------------|-------|
| CUST-123 | Shree Kirana Store |
| CUST-124 | Andheri Mini Mart |
| CUST-125 | Delhi Dukaan |

### Warehouses
| warehouseId | Name |
|-------------|------|
| WH-001 | BLR_Warehouse (Bangalore) |
| WH-002 | MUMB_Warehouse (Mumbai) |
| WH-003 | DEL_Warehouse (Delhi) |

---

## 💰 Shipping Rate Logic

### Transport Mode (based on distance)
| Mode | Distance | Rate |
|------|----------|------|
| Mini Van | 0 – 99 km | Rs 3 / km / kg |
| Truck | 100 – 499 km | Rs 2 / km / kg |
| Aeroplane | 500+ km | Rs 1 / km / kg |

### Delivery Speed
| Speed | Charges |
|-------|---------|
| Standard | Rs 10 flat + base shipping cost |
| Express | Rs 10 flat + Rs 1.2/kg extra + base shipping cost |

### Formula
```
Total = Rs 10 (courier) + (rate × distance × weight) + (1.2 × weight  [only for express])
```

---

## 🏗️ Project Structure

```
kirana-shipping/
├── server.js                          # App entry point
├── seed.js                            # Sample data seeder
├── .env                               # Environment config
├── src/
│   ├── config/
│   │   └── db.js                      # MongoDB connection
│   ├── models/
│   │   ├── Customer.js                # Kirana store schema
│   │   ├── Seller.js                  # Seller schema
│   │   ├── Product.js                 # Product schema
│   │   └── Warehouse.js               # Warehouse schema
│   ├── routes/
│   │   ├── warehouseRoutes.js
│   │   └── shippingRoutes.js
│   ├── controllers/
│   │   ├── warehouseController.js
│   │   └── shippingController.js
│   ├── services/
│   │   ├── shippingCalculator.js      # Strategy Pattern for transport modes
│   │   ├── warehouseService.js        # Nearest warehouse logic
│   │   └── cacheService.js            # In-memory cache (node-cache)
│   ├── middleware/
│   │   └── errorHandler.js            # Global error handler
│   └── utils/
│       └── distanceCalculator.js      # Haversine formula
└── tests/
    ├── shippingCalculator.test.js     # Unit tests
    └── api.test.js                    # Integration tests
```

---

## 🎨 Design Patterns Used

- **Strategy Pattern** — `AeroplaneStrategy`, `TruckStrategy`, `MiniVanStrategy` are swappable transport mode classes. Adding a new transport mode = adding one new class, no existing code changes needed.
- **Factory Pattern** — `getTransportStrategy(distanceKm)` automatically selects the right strategy.
- **Layered Architecture** — Routes → Controllers → Services → Models (clean separation of concerns).

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js (ESM) |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Caching | node-cache (in-memory) |
| Testing | Jest + Supertest + mongodb-memory-server |