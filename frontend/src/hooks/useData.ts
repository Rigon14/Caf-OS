import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi, tablesApi, menuApi, analyticsApi, inventoryApi, paymentsApi } from '@/api/endpoints';
import type { OrderStatus, TableStatus, PaymentMethod, PopularItem } from '@/types';

// ---- Tables ----
export function useTables() {
  return useQuery({
    queryKey: ['tables'],
    queryFn: async () => (await tablesApi.getAll()).data.data.tables,
    refetchInterval: 15000,
  });
}

export function useUpdateTableStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TableStatus }) =>
      tablesApi.updateStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tables'] }); },
  });
}

// ---- Menu ----
export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await menuApi.getCategories()).data.data.categories,
    staleTime: 5 * 60 * 1000,
  });
}

export function useProducts() {
  return useQuery({
    queryKey: ['products'],
    queryFn: async () => (await menuApi.getProducts()).data.data.products,
    staleTime: 5 * 60 * 1000,
  });
}

// ---- Orders ----
export function useOrders(params?: { status?: OrderStatus; tableId?: string }) {
  return useQuery({
    queryKey: ['orders', params],
    queryFn: async () => (await ordersApi.getAll(params)).data.data.orders,
    refetchInterval: 10000,
  });
}

export function useCreateOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ordersApi.create,
    onSuccess: () => {
      // Invalidate all orders queries (including those with parameters)
      qc.invalidateQueries({ queryKey: ['orders'], exact: false });
      qc.invalidateQueries({ queryKey: ['tables'] });
    },
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      ordersApi.updateStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['tables'] });
    },
  });
}

// ---- Payments ----
export function useCreatePayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { orderId: string; method: PaymentMethod; amount: number }) =>
      paymentsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['orders'] });
      qc.invalidateQueries({ queryKey: ['tables'] });
    },
  });
}

// ---- Analytics ----
export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await analyticsApi.getDashboard()).data.data,
    refetchInterval: 30000,
  });
}

export function usePopularItems(days = 7) {
  return useQuery<PopularItem[]>({
    queryKey: ['popular-items', days],
    queryFn: async () => (await analyticsApi.getPopularItems(days)).data.data.popularItems,
    staleTime: 5 * 60 * 1000,
  });
}

// ---- Inventory ----
export function useInventory() {
  return useQuery({
    queryKey: ['inventory'],
    queryFn: async () => (await inventoryApi.getAll()).data.data.items,
    staleTime: 60000,
  });
}

export function useInventoryAlerts() {
  return useQuery({
    queryKey: ['inventory-alerts'],
    queryFn: async () => (await inventoryApi.getAlerts()).data.data.alerts,
    refetchInterval: 60000,
  });
}
