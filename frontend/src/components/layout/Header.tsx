import { useAuthStore } from '@/stores/authStore';
import { useOrders } from '@/hooks/useData';
import { Bell, Wifi } from 'lucide-react';
import { useSocket } from '@/hooks/useSocket';
import {useState} from 'react'

export default function Header({ title }: { title: string }) {
  const user = useAuthStore((s) => s.user);
  const socket = useSocket();
  const { data: activeOrders } = useOrders({ status: 'PREPARING' });
  const [notification, setNotification] = useState(false)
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
        <button className="relative rounded-xl p-2 hover:bg-surface transition-colors" onClick={() => setNotification(!notification)}>
          <Bell size={18} className="text-text-muted" />
          {activeOrders && activeOrders.length > 0 && (
            <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-[10px] font-bold text-white">
              {activeOrders.length}
            </span>
          )}
          {notification && (
            <div className="absolute right-0 mt-2 w-48 rounded-lg bg-white shadow-lg">
              <div className="p-2 text-sm text-text-muted">Active Orders</div>
              <ul>
                {activeOrders?.map((order) => (
                  <li key={order.id} className="border-t border-border px-4 py-2 hover:bg-surface cursor-pointer">
                    Order #{order.orderNumber} - {order.items?.length} items
                  </li>
                ))}
              </ul>
            </div>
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
