import api from './client';
import type {
  User, Table, Category, Product, Order, Payment,
  InventoryItem, DashboardMetrics, PopularItem, ApiResponse,
  OrderStatus, TableStatus, PaymentMethod,
} from '@/types';

// ---- Auth ----
export const authApi = {
  login: (email: string, pinCode?: string, password?: string) =>
    api.post<ApiResponse<{ user: User; tokens: { accessToken: string; refreshToken: string } }>>(
      '/auth/login', { email, pinCode, password }
    ),
  refresh: (refreshToken: string) =>
    api.post<ApiResponse<{ tokens: { accessToken: string; refreshToken: string } }>>(
      '/auth/refresh', { refreshToken }
    ),
  logout: () => api.post('/auth/logout'),
  me: () => api.get<ApiResponse<{ user: User }>>('/auth/me'),
};

// ---- Users ----
export const usersApi = {
  getAll: () => api.get<ApiResponse<{ users: User[] }>>('/users'),
  getById: (id: string) => api.get<ApiResponse<{ user: User }>>(`/users/${id}`),
};

// ---- Tables ----
export const tablesApi = {
  getAll: () => api.get<ApiResponse<{ tables: Table[] }>>('/tables'),
  updateStatus: (id: string, status: TableStatus) =>
    api.put<ApiResponse<{ table: Table }>>(`/tables/${id}/status`, { status }),
};

// ---- Menu ----
export const menuApi = {
  getCategories: () => api.get<ApiResponse<{ categories: Category[] }>>('/menu/categories'),
  getProducts: () => api.get<ApiResponse<{ products: Product[] }>>('/menu/products'),
};

// ---- Orders ----
export const ordersApi = {
  create: (data: { tableId?: string; waiterId?: string; items: Array<{
    productId: string; variantId?: string; quantity: number;
    unitPrice: number; totalPrice: number; specialInstructions?: string;
  }>; notes?: string }) =>
    api.post<ApiResponse<{ order: Order }>>('/orders', data),
  getAll: (params?: { status?: OrderStatus; tableId?: string; date?: string }) =>
    api.get<ApiResponse<{ orders: Order[] }>>('/orders', { params }),
  updateStatus: (id: string, status: OrderStatus) =>
    api.put<ApiResponse<{ order: Order }>>(`/orders/${id}/status`, { status }),
};

// ---- Payments ----
export const paymentsApi = {
  create: (data: { orderId: string; method: PaymentMethod; amount: number }) =>
    api.post<ApiResponse<{ payment: Payment }>>('/payments', data),
  getByOrder: (orderId: string) =>
    api.get<ApiResponse<{ payments: Payment[] }>>(`/payments/order/${orderId}`),
};

// ---- Inventory ----
export const inventoryApi = {
  getAll: () => api.get<ApiResponse<{ items: InventoryItem[] }>>('/inventory/items'),
  getAlerts: () => api.get<ApiResponse<{ alerts: InventoryItem[] }>>('/inventory/alerts'),
};

// ---- Analytics ----
export const analyticsApi = {
  getDashboard: () => api.get<ApiResponse<DashboardMetrics>>('/analytics/dashboard'),
  getPopularItems: (days?: number) =>
    api.get<ApiResponse<{ popularItems: PopularItem[] }>>('/analytics/popular-items', { params: { days } }),
};
