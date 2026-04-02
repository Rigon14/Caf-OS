import { useDashboard, usePopularItems, useOrders, useTables, useInventoryAlerts } from '@/hooks/useData';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { PageLoader } from '@/components/ui/Spinner';
import { formatCurrency, getStatusColor, formatRelativeTime } from '@/lib/utils';
import { DollarSign, ShoppingBag, Users, TrendingUp, AlertTriangle, Coffee } from 'lucide-react';

export default function DashboardPage() {
  const { data: metrics, isLoading } = useDashboard();
  const { data: popular } = usePopularItems(7);
  const { data: activeOrders } = useOrders({ status: 'PREPARING' });
  const { data: tables } = useTables();
  const { data: alerts } = useInventoryAlerts();

  if (isLoading) return <PageLoader message="Loading dashboard..." />;

  const stats = [
    { label: "Today's Revenue", value: formatCurrency(metrics?.today.revenue ?? 0), icon: DollarSign, color: 'bg-success/10 text-success' },
    { label: 'Orders Today', value: metrics?.today.orders ?? 0, icon: ShoppingBag, color: 'bg-preparing/10 text-preparing' },
    { label: 'Customers', value: metrics?.today.customers ?? 0, icon: Users, color: 'bg-accent/10 text-accent-dark' },
    { label: 'Avg. Order', value: formatCurrency(metrics?.today.averageOrder ?? 0), icon: TrendingUp, color: 'bg-served/10 text-served' },
  ];

  const occupiedTables = tables?.filter((t) => t.status === 'OCCUPIED').length ?? 0;
  const totalTables = tables?.length ?? 0;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="flex items-center gap-4">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${s.color}`}>
              <s.icon size={22} />
            </div>
            <div>
              <p className="text-sm text-text-muted">{s.label}</p>
              <p className="text-xl font-bold text-text">{s.value}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Active Orders */}
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-text">Active Orders</h2>
            <Badge className="bg-warning/15 text-warning">{activeOrders?.length ?? 0} preparing</Badge>
          </div>
          {activeOrders && activeOrders.length > 0 ? (
            <div className="space-y-2">
              {activeOrders.slice(0, 8).map((order) => (
                <div key={order.id} className="flex items-center justify-between rounded-xl bg-surface px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-accent-dark">#{order.orderNumber}</span>
                    {order.table && (
                      <span className="text-xs text-text-muted">Table {order.table.tableNumber}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                    <span className="text-xs text-text-muted">{formatRelativeTime(order.createdAt)}</span>
                    <span className="text-sm font-semibold">{formatCurrency(order.totalAmount)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-text-muted">No active orders right now</p>
          )}
        </Card>

        {/* Sidebar Info */}
        <div className="space-y-6">
          {/* Table Occupancy */}
          <Card>
            <h3 className="mb-3 text-sm font-bold text-text">Table Occupancy</h3>
            <div className="flex items-center gap-3">
              <div className="text-3xl font-bold text-accent-dark">{occupiedTables}</div>
              <div className="text-sm text-text-muted">/ {totalTables} tables</div>
            </div>
            <div className="mt-3 h-2 rounded-full bg-surface-dark">
              <div
                className="h-2 rounded-full bg-accent transition-all"
                style={{ width: `${totalTables ? (occupiedTables / totalTables) * 100 : 0}%` }}
              />
            </div>
          </Card>

          {/* Popular Items */}
          <Card>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-text">
              <Coffee size={14} /> Top Sellers
            </h3>
            {popular && popular.length > 0 ? (
              <div className="space-y-2">
                {popular.slice(0, 5).map((item, i) => (
                  <div key={item.productId} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-surface text-[10px] font-bold text-text-muted">
                        {i + 1}
                      </span>
                      <span className="text-sm text-text">{item.name}</span>
                    </div>
                    <span className="text-xs font-medium text-text-muted">{item.totalQuantity} sold</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text-muted">No data yet</p>
            )}
          </Card>

          {/* Inventory Alerts */}
          {alerts && alerts.length > 0 && (
            <Card className="border-warning/30">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-warning">
                <AlertTriangle size={14} /> Low Stock Alerts
              </h3>
              <div className="space-y-2">
                {alerts.slice(0, 4).map((a) => (
                  <div key={a.id} className="flex items-center justify-between text-sm">
                    <span className="text-text">{a.name}</span>
                    <span className="font-medium text-danger">{a.currentStock} {a.unit}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
