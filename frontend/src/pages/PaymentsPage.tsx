import { useState } from 'react';
import { useOrders, useCreatePayment } from '@/hooks/useData';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { PageLoader } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import { formatCurrency, getStatusColor } from '@/lib/utils';
import { useUIStore } from '@/stores/uiStore';
import { CreditCard, Banknote, Smartphone, Gift } from 'lucide-react';
import type { Order, PaymentMethod } from '@/types';

const paymentMethods: { method: PaymentMethod; label: string; icon: typeof CreditCard }[] = [
  { method: 'CASH', label: 'Cash', icon: Banknote },
  { method: 'CARD', label: 'Card', icon: CreditCard },
  { method: 'DIGITAL_WALLET', label: 'Digital Wallet', icon: Smartphone },
  { method: 'GIFT_CARD', label: 'Gift Card', icon: Gift },
];

export default function PaymentsPage() {
  const { data: orders, isLoading } = useOrders({ status: 'SERVED' });
  const createPayment = useCreatePayment();
  const addToast = useUIStore((s) => s.addToast);
  const [selected, setSelected] = useState<Order | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('CASH');

  if (isLoading) return <PageLoader message="Loading..." />;

  async function handlePayment() {
    if (!selected) return;
    try {
      await createPayment.mutateAsync({
        orderId: selected.id,
        method,
        amount: Number(selected.totalAmount),
      });
      addToast({ type: 'success', message: `Payment received for #${selected.orderNumber}` });
      setSelected(null);
    } catch {
      addToast({ type: 'error', message: 'Payment failed' });
    }
  }

  return (
    <div className="animate-fade-in space-y-4">
      <h2 className="text-sm font-bold uppercase tracking-wide text-text-muted">Orders Awaiting Payment</h2>

      {!orders || orders.length === 0 ? (
        <EmptyState icon="💰" title="No pending payments" description="All served orders have been paid." />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {orders.map((order) => (
            <Card key={order.id} hoverable onClick={() => setSelected(order)}>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-text">#{order.orderNumber}</span>
                <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
              </div>
              {order.table && (
                <p className="mt-1 text-xs text-text-muted">Table {order.table.tableNumber}</p>
              )}
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-text-muted">{order.items?.length ?? 0} items</span>
                <span className="text-lg font-bold text-accent-dark">{formatCurrency(order.totalAmount)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Payment Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title={`Pay Order #${selected?.orderNumber ?? ''}`}>
        {selected && (
          <div className="space-y-4">
            {/* Order summary */}
            <div className="rounded-xl bg-surface p-4">
              {selected.items?.map((item) => (
                <div key={item.id} className="flex justify-between py-1 text-sm">
                  <span className="text-text">{item.quantity}× {item.product?.name}</span>
                  <span className="font-medium">{formatCurrency(item.totalPrice)}</span>
                </div>
              ))}
              <div className="mt-2 flex justify-between border-t border-border pt-2 text-base font-bold">
                <span>Total</span>
                <span>{formatCurrency(selected.totalAmount)}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <h4 className="mb-2 text-sm font-bold text-text">Payment Method</h4>
              <div className="grid grid-cols-2 gap-2">
                {paymentMethods.map((pm) => (
                  <button
                    key={pm.method}
                    onClick={() => setMethod(pm.method)}
                    className={`flex items-center gap-2 rounded-xl border p-3 text-sm font-medium transition ${
                      method === pm.method
                        ? 'border-accent bg-accent/10 text-accent-dark'
                        : 'border-border text-text-muted hover:border-accent/30'
                    }`}
                  >
                    <pm.icon size={18} />
                    {pm.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Confirm */}
            <Button
              variant="success"
              size="lg"
              className="w-full"
              onClick={handlePayment}
              loading={createPayment.isPending}
            >
              Confirm Payment — {formatCurrency(selected.totalAmount)}
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
