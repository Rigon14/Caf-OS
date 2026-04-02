import { useAuthStore } from '@/stores/authStore';
import { useOrders } from '@/hooks/useData';
import { Bell, Wifi } from 'lucide-react';
import { useSocket } from '@/hooks/useSocket';

export default function Header({ title }: { title: string }) {
  const user = useAuthStore((s) => s.user);
  const socket = useSocket();
  const { data: activeOrders } = useOrders({ status: 'PREPARING' });

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-white px-6">
      <h1 className="text-xl font-bold text-primary">{title}</h1>
      <div className="flex items-center gap-4">
        {/* Connection status */}
        <div className="flex items-center gap-1.5">
          <Wifi size={14} className={socket?.connected ? 'text-success' : 'text-danger'} />
          <span className="text-xs text-text-muted">
            {socket?.connected ? 'Live' : 'Offline'}
          </span>
        </div>

        {/* Notifications */}
        <button className="relative rounded-xl p-2 hover:bg-surface transition-colors">
          <Bell size={18} className="text-text-muted" />
          {activeOrders && activeOrders.length > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-[10px] font-bold text-white">
              {activeOrders.length}
            </span>
          )}
        </button>

        {/* User */}
        {user && (
          <div className="flex items-center gap-2 rounded-xl bg-surface px-3 py-1.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">
              {user.name.charAt(0)}
            </div>
            <span className="text-sm font-medium text-text">{user.name}</span>
          </div>
        )}
      </div>
    </header>
  );
}
