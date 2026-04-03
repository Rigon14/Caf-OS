import { useState } from 'react';
import { useOrders, useUpdateOrderStatus } from '@/hooks/useData';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import { PageLoader } from '@/components/ui/Spinner';
import { getStatusColor, formatCurrency, formatTime, formatRelativeTime, getOrderStatusIcon } from '@/lib/utils';
import { useUIStore } from '@/stores/uiStore';
import { Filter, ChevronRight } from 'lucide-react';
import type { Order, OrderStatus } from '@/types';

const statusFlow: Record<string, OrderStatus[]> = {
  DRAFT: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY', 'CANCELLED'],
  READY: ['SERVED'],
  SERVED: ['COMPLETED'],
};

const filterTabs: { label: string; status?: OrderStatus }[] = [
  { label: 'All' },
  { label: 'Confirmed', status: 'CONFIRMED' },
  { label: 'Preparing', status: 'PREPARING' },
  { label: 'Ready', status: 'READY' },
  { label: 'Served', status: 'SERVED' }, // Orders ready for payment
  { label: 'Completed', status: 'COMPLETED' },
];

export default function OrdersPage() {
  const [filter, setFilter] = useState<OrderStatus | undefined>();
  const [selected, setSelected] = useState<Order | null>(null);
  const { data: orders, isLoading } = useOrders(filter ? { status: filter } : undefined);
  const updateStatus = useUpdateOrderStatus();
  const addToast = useUIStore((s) => s.addToast);

  if (isLoading) return <PageLoader message="Loading orders..." />;

  async function handleStatusChange(id: string, status: OrderStatus) {
    try {
      await updateStatus.mutateAsync({ id, status });
      addToast({ type: 'success', message: `Order updated to ${status.toLowerCase()}` });
      setSelected(null);
    } catch {
      addToast({ type: 'error', message: 'Failed to update order' });
    }
  }

  return (
    <div className="animate-fade-in space-y-4">
      {/* Filter Tabs */}
      <div className="flex items-center gap-3">
        <Filter size={16} className="text-text-muted" />
        <div className="flex gap-1 rounded-xl bg-surface-dark p-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.label}
              onClick={() => setFilter(tab.status)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                filter === tab.status ? 'bg-white text-text shadow-sm' : 'text-text-muted hover:text-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      {!orders || orders.length === 0 ? (
        <EmptyState icon="📋" title="No orders found" description="No orders match the current filter." />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <Card
              key={order.id}
              hoverable
              onClick={() => setSelected(order)}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <span className="text-xl">{getOrderStatusIcon(order.status)}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-text">#{order.orderNumber}</span>
                    <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                  </div>
                  <div className="mt-0.5 flex items-center gap-3 text-xs text-text-muted">
                    {order.table && <span>Table {order.table.tableNumber}</span>}
                    <span>{order.items?.length ?? 0} items</span>
                    <span>{formatRelativeTime(order.createdAt)}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-lg font-bold text-text">{formatCurrency(order.totalAmount)}</span>
                <ChevronRight size={16} className="text-text-muted" />
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Order Detail Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Order #${selected?.orderNumber ?? ''}`} size="lg">
        {selected && (
          <div className="space-y-4">
            {/* Meta */}
            <div className="flex flex-wrap gap-3">
              <Badge className={getStatusColor(selected.status)}>{selected.status}</Badge>
              {selected.table && <Badge className="bg-surface text-text">Table {selected.table.tableNumber}</Badge>}
              <Badge className="bg-surface text-text-muted">{formatTime(selected.createdAt)}</Badge>
            </div>

            {/* Items */}
            <div className="rounded-xl border border-border">
              <div className="border-b border-border px-4 py-2">
                <h4 className="text-xs font-bold uppercase text-text-muted">Items</h4>
              </div>
              <div className="divide-y divide-border">
                {selected.items?.map((item) => (
                  <div key={item.id} className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Badge className={getStatusColor(item.status)}>{item.status}</Badge>
                      <div>
                        <span className="text-sm font-medium text-text">{item.product?.name ?? 'Product'}</span>
                        {item.variant && (
                          <span className="ml-1 text-xs text-text-muted">({item.variant.name})</span>
                        )}
                        {item.specialInstructions && (
                          <p className="text-xs text-text-muted italic">"{item.specialInstructions}"</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm text-text-muted">×{item.quantity}</span>
                      <span className="ml-3 text-sm font-semibold">{formatCurrency(item.totalPrice)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="rounded-xl bg-surface p-4 space-y-1.5">
              <div className="flex justify-between text-sm"><span className="text-text-muted">Subtotal</span><span>{formatCurrency(selected.subtotal)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-text-muted">Tax</span><span>{formatCurrency(selected.taxAmount)}</span></div>
              {Number(selected.discountAmount) > 0 && (
                <div className="flex justify-between text-sm"><span className="text-text-muted">Discount</span><span className="text-success">-{formatCurrency(selected.discountAmount)}</span></div>
              )}
              <div className="flex justify-between border-t border-border pt-1.5 text-base font-bold">
                <span>Total</span><span>{formatCurrency(selected.totalAmount)}</span>
              </div>
            </div>

            {/* Notes */}
            {selected.notes && (
              <div className="rounded-xl bg-surface p-3">
                <span className="text-xs font-medium text-text-muted">Notes:</span>
                <p className="text-sm text-text">{selected.notes}</p>
              </div>
            )}

            {/* Actions */}
            {statusFlow[selected.status] && (
              <div className="flex gap-2 pt-2">
                {statusFlow[selected.status].map((next) => (
                  <Button
                    key={next}
                    variant={next === 'CANCELLED' ? 'danger' : 'primary'}
                    onClick={() => handleStatusChange(selected.id, next)}
                    loading={updateStatus.isPending}
                  >
                    {next === 'CANCELLED' ? 'Cancel' : `Mark ${next.toLowerCase()}`}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
