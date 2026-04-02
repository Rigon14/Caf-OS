// ---- Enums ----
export type UserRole = 'WAITER' | 'BARISTA' | 'CASHIER' | 'MANAGER' | 'ADMIN';
export type TableStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'CLEANING' | 'OUT_OF_ORDER';
export type OrderStatus = 'DRAFT' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'SERVED' | 'COMPLETED' | 'CANCELLED';
export type OrderItemStatus = 'PENDING' | 'PREPARING' | 'READY' | 'SERVED';
export type PaymentMethod = 'CASH' | 'CARD' | 'DIGITAL_WALLET' | 'GIFT_CARD';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
export type CustomizationType = 'SINGLE_SELECT' | 'MULTI_SELECT' | 'QUANTITY';

// ---- Models ----
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

export interface Table {
  id: string;
  tableNumber: string;
  capacity: number;
  status: TableStatus;
  zone: string;
  xPosition: number;
  yPosition: number;
  activeOrders?: Order[];
  orders?: Order[];
  reservations?: Reservation[];
}

export interface Reservation {
  id: string;
  tableId: string;
  customerName: string;
  customerPhone?: string;
  partySize: number;
  reservedAt: string;
  durationMinutes: number;
  status: string;
  notes?: string;
}

export interface Category {
  id: string;
  name: string;
  displayOrder: number;
  isActive: boolean;
  icon?: string;
  color?: string;
  products?: Product[];
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  category?: Category;
  description?: string;
  basePrice: number | string;
  costPrice?: number | string;
  preparationTime: number;
  isActive: boolean;
  imageUrl?: string;
  allergens: string[];
  displayOrder: number;
  variants?: ProductVariant[];
  customizations?: ProductCustomization[];
}

export interface ProductVariant {
  id: string;
  productId: string;
  name: string;
  priceModifier: number | string;
  isDefault: boolean;
}

export interface ProductCustomization {
  id: string;
  productId: string;
  name: string;
  type: CustomizationType;
  isRequired: boolean;
  displayOrder: number;
  options?: CustomizationOption[];
}

export interface CustomizationOption {
  id: string;
  customizationId: string;
  name: string;
  priceModifier: number | string;
  isDefault: boolean;
  displayOrder: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  tableId?: string;
  table?: Table;
  waiterId: string;
  waiter?: User;
  status: OrderStatus;
  subtotal: number | string;
  taxAmount: number | string;
  discountAmount: number | string;
  totalAmount: number | string;
  customerCount: number;
  notes?: string;
  items?: OrderItem[];
  payments?: Payment[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  product?: Product;
  variantId?: string;
  variant?: ProductVariant;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: OrderItemStatus;
  specialInstructions?: string;
  customizations?: ItemCustomization[];
  createdAt: string;
}

export interface ItemCustomization {
  id: string;
  orderItemId: string;
  customizationOptionId: string;
  customizationOption?: CustomizationOption;
  quantity: number;
}

export interface Payment {
  id: string;
  orderId: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  transactionId?: string;
  processedAt?: string;
  processedById?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  currentStock: number;
  minimumStock: number;
  costPerUnit: number;
  supplier?: string;
  lastRestockedAt?: string;
}

export interface DashboardMetrics {
  today: {
    revenue: number;
    orders: number;
    customers: number;
    averageOrder: number;
  };
}

export interface PopularItem {
  productId: string;
  name: string;
  totalQuantity: number;
  totalRevenue: number;
}

// ---- API Response ----
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// ---- Cart (client-only) ----
export interface CartItem {
  product: Product;
  variant?: ProductVariant;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  specialInstructions?: string;
  selectedCustomizations: SelectedCustomization[];
}

export interface SelectedCustomization {
  customizationId: string;
  optionId: string;
  optionName: string;
  priceModifier: number;
  quantity: number;
}
