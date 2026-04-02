import { useTables, useUpdateTableStatus } from '@/hooks/useData';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import { getStatusColor, formatCurrency } from '@/lib/utils';
import { useUIStore } from '@/stores/uiStore';
import { useNavigate } from 'react-router-dom';
import { Users, ShoppingBag } from 'lucide-react';
import type { TableStatus } from '@/types';

const statusActions: Record<string, { label: string; next: TableStatus; variant: 'primary' | 'secondary' | 'success' | 'danger' }[]> = {
  AVAILABLE: [{ label: 'Seat Guests', next: 'OCCUPIED', variant: 'secondary' }],
  OCCUPIED: [
    { label: 'Mark Cleaning', next: 'CLEANING', variant: 'primary' },
  ],
  RESERVED: [{ label: 'Seat Guests', next: 'OCCUPIED', variant: 'secondary' }],
  CLEANING: [{ label: 'Mark Available', next: 'AVAILABLE', variant: 'success' }],
  OUT_OF_ORDER: [{ label: 'Mark Available', next: 'AVAILABLE', variant: 'success' }],
};

export default function TablesPage() {
  const { data: tables, isLoading } = useTables();
  const updateStatus = useUpdateTableStatus();
  const addToast = useUIStore((s) => s.addToast);
  const navigate = useNavigate();

  if (isLoading) return <PageLoader message="Loading tables..." />;
  if (!tables || tables.length === 0) return <EmptyState icon="🪑" title="No tables configured" />;

  async function handleStatusChange(id: string, status: TableStatus) {
    try {
      await updateStatus.mutateAsync({ id, status });
      addToast({ type: 'success', message: `Table updated to ${status.toLowerCase()}` });
    } catch {
      addToast({ type: 'error', message: 'Failed to update table' });
    }
  }

  const zones = [...new Set(tables.map((t) => t.zone))];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Summary */}
      <div className="flex flex-wrap gap-3">
        {(['AVAILABLE', 'OCCUPIED', 'RESERVED', 'CLEANING'] as TableStatus[]).map((status) => {
          const count = tables.filter((t) => t.status === status).length;
          return (
            <Badge key={status} className={getStatusColor(status)}>
              {status}: {count}
            </Badge>
          );
        })}
      </div>

      {/* Table Grid by Zone */}
      {zones.map((zone) => (
        <div key={zone}>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-text-muted">{zone}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tables
              .filter((t) => t.zone === zone)
              .sort((a, b) => Number(a.tableNumber) - Number(b.tableNumber))
              .map((table) => {
                const activeOrders = table.orders ?? table.activeOrders ?? [];
                const totalAmount = activeOrders.reduce((s, o) => s + Number(o.totalAmount), 0);
                return (
                  <Card key={table.id} hoverable className="relative">
                    {/* Status indicator */}
                    <div className={`absolute right-4 top-4 h-2.5 w-2.5 rounded-full ${
                      table.status === 'AVAILABLE' ? 'bg-success' :
                      table.status === 'OCCUPIED' ? 'bg-accent animate-pulse-dot' :
                      table.status === 'RESERVED' ? 'bg-preparing' :
                      table.status === 'CLEANING' ? 'bg-warning' : 'bg-danger'
                    }`} />

                    <div className="mb-3">
                      <h3 className="text-lg font-bold text-text">Table {table.tableNumber}</h3>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge className={getStatusColor(table.status)}>{table.status}</Badge>
                        <span className="flex items-center gap-1 text-xs text-text-muted">
                          <Users size={12} /> {table.capacity}
                        </span>
                      </div>
                    </div>

                    {/* Active orders info */}
                    {activeOrders.length > 0 && (
                      <div className="mb-3 rounded-lg bg-surface p-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1 text-text-muted">
                            <ShoppingBag size={12} /> {activeOrders.length} order{activeOrders.length > 1 ? 's' : ''}
                          </span>
                          <span className="font-semibold text-text">{formatCurrency(totalAmount)}</span>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-2">
                      {table.status === 'OCCUPIED' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => navigate(`/menu?table=${table.id}`)}
                        >
                          New Order
                        </Button>
                      )}
                      {statusActions[table.status]?.map((action) => (
                        <Button
                          key={action.next}
                          size="sm"
                          variant={action.variant}
                          onClick={() => handleStatusChange(table.id, action.next)}
                          loading={updateStatus.isPending}
                        >
                          {action.label}
                        </Button>
                      ))}
                    </div>
                  </Card>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}
