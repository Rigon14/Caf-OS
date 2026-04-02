import { useCallback } from 'react';
import { useOrders, useUpdateOrderStatus } from '@/hooks/useData';
import { useSocketEvent } from '@/hooks/useSocket';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { PageLoader } from '@/components/ui/Spinner';
import { getStatusColor, formatRelativeTime } from '@/lib/utils';
import { useUIStore } from '@/stores/uiStore';
import { useQueryClient } from '@tanstack/react-query';
import { Clock, CheckCircle, ChefHat, Bell } from 'lucide-react';
import type { OrderStatus } from '@/types';

export default function KitchenPage() {
  const { data: confirmedOrders, isLoading: l1 } = useOrders({ status: 'CONFIRMED' });
  const { data: preparingOrders, isLoading: l2 } = useOrders({ status: 'PREPARING' });
  const { data: readyOrders, isLoading: l3 } = useOrders({ status: 'READY' });
  const updateStatus = useUpdateOrderStatus();
  const addToast = useUIStore((s) => s.addToast);
  const qc = useQueryClient();

  // Real-time order updates
  const handleOrderUpdate = useCallback(() => {
    qc.invalidateQueries({ queryKey: ['orders'] });
  }, [qc]);
  useSocketEvent('order_updated', handleOrderUpdate);

  if (l1 || l2 || l3) return <PageLoader message="Loading kitchen..." />;

  async function handleStatus(id: string, status: OrderStatus, orderNum: string) {
    try {
      await updateStatus.mutateAsync({ id, status });
      addToast({ type: 'success', message: `#${orderNum} → ${status.toLowerCase()}` });
    } catch {
      addToast({ type: 'error', message: 'Failed to update' });
    }
  }

  const columns = [
    { title: 'Incoming', icon: Clock, orders: confirmedOrders ?? [], color: 'text-preparing', bgColor: 'bg-preparing/10' },
    { title: 'Preparing', icon: ChefHat, orders: preparingOrders ?? [], color: 'text-warning', bgColor: 'bg-warning/10' },
    { title: 'Ready to Serve', icon: Bell, orders: readyOrders ?? [], color: 'text-success', bgColor: 'bg-success/10' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="grid h-[calc(100vh-9rem)] grid-cols-3 gap-4">
        {columns.map((col) => (
          <div key={col.title} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-white">
            {/* Column Header */}
            <div className={`flex items-center gap-2 px-4 py-3 ${col.bgColor}`}>
              <col.icon size={18} className={col.color} />
              <span className="text-sm font-bold text-text">{col.title}</span>
              <Badge className={`ml-auto ${col.bgColor} ${col.color}`}>
                {col.orders.length}
              </Badge>
            </div>

            {/* Cards */}
            <div className="flex-1 space-y-3 overflow-y-auto p-3">
              {col.orders.length === 0 ? (
                <EmptyState
                  icon={<CheckCircle size={24} className="text-text-muted" />}
                  title="All clear"
                  description="No orders here"
                  className="py-8"
                />
              ) : (
                col.orders.map((order) => (
                  <Card key={order.id} className="p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold text-accent-dark">#{order.orderNumber}</span>
                      <span className="text-xs text-text-muted">{formatRelativeTime(order.createdAt)}</span>
                    </div>
                    {order.table && (
                      <Badge className="bg-surface text-text-muted">Table {order.table.tableNumber}</Badge>
                    )}

                    {/* Items */}
                    <div className="space-y-1.5">
                      {order.items?.map((item) => (
                        <div key={item.id} className="flex items-start justify-between rounded-lg bg-surface px-2.5 py-1.5">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-text">
                                <strong className="text-accent-dark">{item.quantity}×</strong> {item.product?.name ?? 'Item'}
                              </span>
                              <Badge className={`text-[10px] ${getStatusColor(item.status)}`}>{item.status}</Badge>
                            </div>
                            {item.variant && (
                              <span className="text-xs text-text-muted">{item.variant.name}</span>
                            )}
                            {item.specialInstructions && (
                              <p className="mt-0.5 text-xs italic text-warning">⚠ {item.specialInstructions}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Notes */}
                    {order.notes && (
                      <div className="rounded-lg bg-warning/10 px-2.5 py-1.5 text-xs text-warning">
                        📝 {order.notes}
                      </div>
                    )}

                    {/* Action */}
                    <div className="flex gap-2 pt-1">
                      {order.status === 'CONFIRMED' && (
                        <Button
                          size="sm"
                          variant="primary"
                          className="w-full"
                          onClick={() => handleStatus(order.id, 'PREPARING', order.orderNumber)}
                          loading={updateStatus.isPending}
                          icon={<ChefHat size={14} />}
                        >
                          Start Preparing
                        </Button>
                      )}
                      {order.status === 'PREPARING' && (
                        <Button
                          size="sm"
                          variant="success"
                          className="w-full"
                          onClick={() => handleStatus(order.id, 'READY', order.orderNumber)}
                          loading={updateStatus.isPending}
                          icon={<Bell size={14} />}
                        >
                          Mark Ready
                        </Button>
                      )}
                      {order.status === 'READY' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          className="w-full"
                          onClick={() => handleStatus(order.id, 'SERVED', order.orderNumber)}
                          loading={updateStatus.isPending}
                          icon={<CheckCircle size={14} />}
                        >
                          Mark Served
                        </Button>
                      )}
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
