# CaféOS Database Schema Design

## Core Entities

### Users & Roles
```sql
-- PostgreSQL Schema
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL, -- 'waiter', 'barista', 'cashier', 'manager', 'admin'
  pin_code VARCHAR(6), -- Quick login for tablets
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE shifts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  started_at TIMESTAMP DEFAULT NOW(),
  ended_at TIMESTAMP,
  cafe_id UUID REFERENCES cafes(id)
);
```

### Tables & Seating
```sql
CREATE TABLE tables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  table_number VARCHAR(10) NOT NULL,
  capacity INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'available', -- 'available', 'occupied', 'reserved', 'cleaning'
  zone VARCHAR(50), -- 'indoor', 'outdoor', 'vip'
  x_position FLOAT, -- For floor plan
  y_position FLOAT,
  cafe_id UUID REFERENCES cafes(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE reservations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  table_id UUID REFERENCES tables(id),
  customer_name VARCHAR(255),
  customer_phone VARCHAR(20),
  party_size INTEGER,
  reserved_at TIMESTAMP,
  duration_minutes INTEGER DEFAULT 90,
  status VARCHAR(20) DEFAULT 'confirmed', -- 'confirmed', 'seated', 'completed', 'cancelled'
  notes TEXT
);
```

### Menu & Products
```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  icon VARCHAR(255), -- icon name or URL
  color VARCHAR(7) -- hex color for UI
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  category_id UUID REFERENCES categories(id),
  description TEXT,
  base_price DECIMAL(10,2) NOT NULL,
  cost_price DECIMAL(10,2), -- for profit analysis
  preparation_time INTEGER DEFAULT 5, -- minutes
  is_active BOOLEAN DEFAULT true,
  image_url VARCHAR(500),
  allergens TEXT[], -- array of allergen codes
  nutritional_info JSONB,
  display_order INTEGER DEFAULT 0
);

CREATE TABLE product_variants (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id),
  name VARCHAR(255) NOT NULL, -- 'Small', 'Medium', 'Large'
  price_modifier DECIMAL(10,2) DEFAULT 0, -- +/- from base price
  is_default BOOLEAN DEFAULT false
);

CREATE TABLE product_customizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id),
  name VARCHAR(255) NOT NULL, -- 'Milk Type', 'Sugar Level'
  type VARCHAR(50) NOT NULL, -- 'single_select', 'multi_select', 'quantity'
  is_required BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0
);

CREATE TABLE customization_options (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customization_id UUID REFERENCES product_customizations(id),
  name VARCHAR(255) NOT NULL, -- 'Oat Milk', 'No Sugar'
  price_modifier DECIMAL(10,2) DEFAULT 0,
  is_default BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0
);
```

### Orders & Payments
```sql
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_number VARCHAR(20) UNIQUE NOT NULL, -- Auto-generated: CF001, CF002
  table_id UUID REFERENCES tables(id),
  waiter_id UUID REFERENCES users(id),
  status VARCHAR(20) DEFAULT 'draft', -- 'draft', 'confirmed', 'preparing', 'ready', 'served', 'completed', 'cancelled'
  subtotal DECIMAL(10,2) DEFAULT 0,
  tax_amount DECIMAL(10,2) DEFAULT 0,
  discount_amount DECIMAL(10,2) DEFAULT 0,
  total_amount DECIMAL(10,2) DEFAULT 0,
  customer_count INTEGER DEFAULT 1,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP
);

CREATE TABLE order_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  variant_id UUID REFERENCES product_variants(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'preparing', 'ready', 'served'
  special_instructions TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE item_customizations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_item_id UUID REFERENCES order_items(id) ON DELETE CASCADE,
  customization_option_id UUID REFERENCES customization_options(id),
  quantity INTEGER DEFAULT 1
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id),
  method VARCHAR(50) NOT NULL, -- 'cash', 'card', 'digital_wallet', 'gift_card'
  amount DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'completed', 'failed', 'refunded'
  transaction_id VARCHAR(255), -- External payment processor ID
  processed_at TIMESTAMP,
  processed_by_id UUID REFERENCES users(id)
);
```

### Inventory & Stock
```sql
CREATE TABLE inventory_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100), -- 'beans', 'milk', 'syrups', 'food_ingredients'
  unit VARCHAR(50) NOT NULL, -- 'kg', 'liters', 'pieces'
  current_stock DECIMAL(10,3) NOT NULL DEFAULT 0,
  minimum_stock DECIMAL(10,3) NOT NULL DEFAULT 0,
  cost_per_unit DECIMAL(10,2),
  supplier VARCHAR(255),
  last_restocked_at TIMESTAMP
);

CREATE TABLE product_recipes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID REFERENCES products(id),
  inventory_item_id UUID REFERENCES inventory_items(id),
  quantity_needed DECIMAL(10,3) NOT NULL, -- Amount needed per product
  unit VARCHAR(50) NOT NULL
);

CREATE TABLE stock_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  inventory_item_id UUID REFERENCES inventory_items(id),
  type VARCHAR(50) NOT NULL, -- 'restock', 'consumption', 'waste', 'adjustment'
  quantity DECIMAL(10,3) NOT NULL, -- Positive for in, negative for out
  reference_id UUID, -- order_id for consumption, purchase_id for restock
  notes TEXT,
  created_by_id UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);
```

## Firestore Collections (Real-time data)

```javascript
// Real-time collections for immediate sync
{
  // Active orders for kitchen/bar displays
  "activeOrders": {
    "orderId": {
      "orderNumber": "CF001",
      "tableNumber": "5",
      "items": [
        {
          "id": "item1",
          "productName": "Cappuccino",
          "quantity": 2,
          "customizations": ["Oat Milk", "Extra Shot"],
          "status": "preparing",
          "prepTime": 8,
          "assignedTo": "barista_id"
        }
      ],
      "priority": "normal", // "low", "normal", "high", "urgent"
      "estimatedReady": "2024-01-15T10:30:00Z",
      "updatedAt": "2024-01-15T10:25:00Z"
    }
  },

  // Table status for floor plan
  "tableStatus": {
    "tableId": {
      "number": "5",
      "status": "occupied",
      "partySize": 4,
      "waiterId": "user123",
      "orderIds": ["order1", "order2"],
      "occupiedSince": "2024-01-15T09:15:00Z",
      "lastActivity": "2024-01-15T10:25:00Z"
    }
  },

  // Live notifications
  "notifications": {
    "notificationId": {
      "type": "order_ready",
      "targetRole": "waiter", 
      "targetUserId": "user123",
      "orderId": "order1",
      "tableNumber": "5",
      "message": "Order CF001 ready for table 5",
      "priority": "high",
      "createdAt": "2024-01-15T10:30:00Z",
      "readAt": null,
      "actionRequired": true
    }
  }
}
```

## Performance Indexes
```sql
-- Critical indexes for fast queries
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_table_date ON orders(table_id, created_at);
CREATE INDEX idx_order_items_status ON order_items(status, created_at);
CREATE INDEX idx_tables_status ON tables(status);
CREATE INDEX idx_users_role_active ON users(role, is_active);
CREATE INDEX idx_products_category_active ON products(category_id, is_active);
```