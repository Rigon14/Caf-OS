import { useInventory, useInventoryAlerts } from '@/hooks/useData';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { PageLoader } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import { formatCurrency, formatDate } from '@/lib/utils';
import { AlertTriangle } from 'lucide-react';

export default function InventoryPage() {
  const { data: items, isLoading } = useInventory();
  const { data: alerts } = useInventoryAlerts();

  if (isLoading) return <PageLoader message="Loading inventory..." />;
  if (!items || items.length === 0) return <EmptyState icon="📦" title="No inventory items" />;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Alerts */}
      {alerts && alerts.length > 0 && (
        <Card className="border-warning/30 bg-warning/5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={16} className="text-warning" />
            <h2 className="text-sm font-bold text-warning">Low Stock Alerts ({alerts.length})</h2>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {alerts.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-lg bg-white px-3 py-2">
                <span className="text-sm font-medium text-text">{a.name}</span>
                <Badge className="bg-danger/10 text-danger">
                  {a.currentStock} / {a.minimumStock} {a.unit}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Inventory Table */}
      <Card className="overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-surface">
                <th className="px-4 py-3 text-left font-semibold text-text-muted">Item</th>
                <th className="px-4 py-3 text-left font-semibold text-text-muted">Category</th>
                <th className="px-4 py-3 text-right font-semibold text-text-muted">Stock</th>
                <th className="px-4 py-3 text-right font-semibold text-text-muted">Min. Stock</th>
                <th className="px-4 py-3 text-right font-semibold text-text-muted">Cost/Unit</th>
                <th className="px-4 py-3 text-left font-semibold text-text-muted">Supplier</th>
                <th className="px-4 py-3 text-left font-semibold text-text-muted">Last Restocked</th>
                <th className="px-4 py-3 text-center font-semibold text-text-muted">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((item) => {
                const isLow = item.currentStock <= item.minimumStock;
                return (
                  <tr key={item.id} className="hover:bg-surface/50">
                    <td className="px-4 py-3 font-medium text-text">{item.name}</td>
                    <td className="px-4 py-3 text-text-muted">{item.category}</td>
                    <td className="px-4 py-3 text-right font-semibold">{item.currentStock} {item.unit}</td>
                    <td className="px-4 py-3 text-right text-text-muted">{item.minimumStock} {item.unit}</td>
                    <td className="px-4 py-3 text-right">{formatCurrency(item.costPerUnit)}</td>
                    <td className="px-4 py-3 text-text-muted">{item.supplier ?? '—'}</td>
                    <td className="px-4 py-3 text-text-muted">{item.lastRestockedAt ? formatDate(item.lastRestockedAt) : '—'}</td>
                    <td className="px-4 py-3 text-center">
                      <Badge className={isLow ? 'bg-danger/10 text-danger' : 'bg-success/10 text-success'}>
                        {isLow ? 'Low' : 'OK'}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
