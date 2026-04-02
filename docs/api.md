# 📡 CaféOS API Documentation

## Base URL
```
http://localhost:3001/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Get Token
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "waiter1@cafeos.com",
  "pinCode": "1111"
}
```

## 📍 Core Endpoints

### 🔐 Authentication Endpoints

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "waiter1@cafeos.com",
  "pinCode": "1111"
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

#### Logout
```http
POST /api/auth/logout
Authorization: Bearer <token>
```

### 🪑 Table Management

#### Get All Tables
```http
GET /api/tables
Authorization: Bearer <token>
```

#### Update Table Status
```http
PUT /api/tables/{tableId}/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "OCCUPIED"
}
```

### 📋 Menu Management

#### Get Categories with Products
```http
GET /api/menu/categories
Authorization: Bearer <token>
```

#### Get All Products
```http
GET /api/menu/products
Authorization: Bearer <token>
```

### 🧾 Order Management

#### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "tableId": "table-uuid-here",
  "items": [
    {
      "productId": "product-uuid-here",
      "variantId": "variant-uuid-here",
      "quantity": 2,
      "unitPrice": 4.50,
      "totalPrice": 9.00,
      "specialInstructions": "Extra hot"
    }
  ],
  "notes": "Customer birthday"
}
```

#### Get Orders
```http
GET /api/orders
Authorization: Bearer <token>

# Optional query parameters:
# ?status=PREPARING
# ?tableId=table-uuid
# ?date=2024-01-15
```

#### Update Order Status
```http
PUT /api/orders/{orderId}/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "READY"
}
```

### 💳 Payment Processing

#### Process Payment
```http
POST /api/payments
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "order-uuid-here",
  "method": "CARD",
  "amount": 13.23
}
```

#### Get Order Payments
```http
GET /api/payments/order/{orderId}
Authorization: Bearer <token>
```

### 📦 Inventory Management

#### Get Inventory Items
```http
GET /api/inventory/items
Authorization: Bearer <token>
```

#### Get Low Stock Alerts
```http
GET /api/inventory/alerts
Authorization: Bearer <token>
```

### 📊 Analytics

#### Get Dashboard Data
```http
GET /api/analytics/dashboard
Authorization: Bearer <token>
```

#### Get Popular Items
```http
GET /api/analytics/popular-items
Authorization: Bearer <token>

# Optional query parameter:
# ?days=7  (default: 7 days)
```

## 🧪 Testing Examples

### Complete Order Flow

1. **Login as Waiter**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "waiter1@cafeos.com",
    "pinCode": "1111"
  }'
```

2. **Get Menu Categories**
```bash
curl -H "Authorization: Bearer <your-token>" \
  http://localhost:3001/api/menu/categories
```

3. **Get Available Tables**
```bash
curl -H "Authorization: Bearer <your-token>" \
  http://localhost:3001/api/tables
```

4. **Create Order**
```bash
curl -X POST http://localhost:3001/api/orders \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "tableId": "<table-id-from-step-3>",
    "items": [
      {
        "productId": "<product-id-from-step-2>",
        "quantity": 1,
        "unitPrice": 4.50,
        "totalPrice": 4.50
      }
    ]
  }'
```

5. **Process Payment**
```bash
curl -X POST http://localhost:3001/api/payments \
  -H "Authorization: Bearer <your-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "<order-id-from-step-4>",
    "method": "CARD",
    "amount": 4.50
  }'
```

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data here
  }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "status": 400,
    "details": [] // Optional validation details
  }
}
```

## 🔌 Real-time Events (Socket.IO)

### Connection
```javascript
const socket = io('http://localhost:3001', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

### Events You Can Emit
```javascript
// Join kitchen room (for baristas/kitchen staff)
socket.emit('join_kitchen');

// Join table room (for waiters)
socket.emit('join_table', 'table-id');

// Update order status
socket.emit('order_status_update', {
  orderId: 'order-id',
  status: 'READY'
});

// Notify order ready
socket.emit('order_ready', {
  orderId: 'order-id',
  tableNumber: '5',
  items: ['Cappuccino x2', 'Croissant x1']
});
```

### Events You Can Listen To
```javascript
// Order updates
socket.on('order_updated', (data) => {
  console.log('Order updated:', data);
});

// Order ready notifications
socket.on('order_ready_notification', (data) => {
  console.log('Order ready:', data);
});

// Table updates
socket.on('table_updated', (data) => {
  console.log('Table status changed:', data);
});

// Staff notifications
socket.on('notification', (data) => {
  console.log('New notification:', data);
});

// Inventory alerts
socket.on('inventory_alert', (data) => {
  console.log('Low stock alert:', data);
});
```

## 🧾 Order Status Flow

```
DRAFT → CONFIRMED → PREPARING → READY → SERVED → COMPLETED
                        ↓
                   CANCELLED (possible at any stage)
```

## 🪑 Table Status Values

- **AVAILABLE** - Table is free and clean
- **OCCUPIED** - Customer seated, order in progress
- **RESERVED** - Reserved for future customer
- **CLEANING** - Being cleaned between customers
- **OUT_OF_ORDER** - Table temporarily unavailable

## 👥 User Roles & Permissions

- **ADMIN** - Full system access
- **MANAGER** - Analytics, inventory, staff management
- **CASHIER** - Payment processing, order completion
- **WAITER** - Table management, order creation
- **BARISTA** - Kitchen display, order preparation

## 🚨 Rate Limits

- **Authentication**: 5 requests per 15 minutes
- **Orders**: 10 requests per minute
- **Payments**: 3 requests per minute
- **General API**: 100 requests per 15 minutes