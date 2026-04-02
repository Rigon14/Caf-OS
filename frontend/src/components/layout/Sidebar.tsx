import { NavLink, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import {
  LayoutDashboard, UtensilsCrossed, ShoppingBag, ChefHat,
  Wallet, Package, Users, PanelLeftClose, PanelLeft, LogOut, Coffee,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['MANAGER', 'ADMIN'] },
  { to: '/tables', label: 'Tables', icon: UtensilsCrossed, roles: ['WAITER', 'MANAGER', 'ADMIN'] },
  { to: '/orders', label: 'Orders', icon: ShoppingBag, roles: ['WAITER', 'CASHIER', 'MANAGER', 'ADMIN'] },
  { to: '/menu', label: 'New Order', icon: Coffee, roles: ['WAITER', 'CASHIER', 'MANAGER', 'ADMIN'] },
  { to: '/kitchen', label: 'Kitchen', icon: ChefHat, roles: ['BARISTA', 'MANAGER', 'ADMIN'] },
  { to: '/payments', label: 'Payments', icon: Wallet, roles: ['CASHIER', 'MANAGER', 'ADMIN'] },
  { to: '/inventory', label: 'Inventory', icon: Package, roles: ['MANAGER', 'ADMIN'] },
  { to: '/staff', label: 'Staff', icon: Users, roles: ['MANAGER', 'ADMIN'] },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const location = useLocation();

  const filtered = navItems.filter((n) => !user || n.roles.includes(user.role));

  return (
    <aside className={cn(
      'flex h-full flex-col border-r border-border bg-white transition-all duration-200',
      sidebarOpen ? 'w-60' : 'w-[68px]'
    )}>
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-border px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-white font-bold text-sm">
          C
        </div>
        {sidebarOpen && <span className="text-lg font-bold text-primary">CaféOS</span>}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {filtered.map((item) => {
          const isActive = item.to === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-accent/10 text-accent-dark'
                  : 'text-text-muted hover:bg-surface hover:text-text'
              )}
            >
              <item.icon size={20} className="shrink-0" />
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-3 space-y-2">
        {sidebarOpen && user && (
          <div className="mb-1 rounded-xl bg-surface px-3 py-2">
            <div className="text-sm font-semibold text-text truncate">{user.name}</div>
            <div className="text-xs text-text-muted">{user.role}</div>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-text-muted hover:bg-surface hover:text-text transition-colors"
        >
          {sidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeft size={20} />}
          {sidebarOpen && <span>Collapse</span>}
        </button>
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-danger hover:bg-danger/5 transition-colors"
        >
          <LogOut size={20} />
          {sidebarOpen && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
