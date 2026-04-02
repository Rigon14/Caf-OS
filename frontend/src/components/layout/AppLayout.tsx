import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import ToastContainer from '@/components/ui/Toast';

const titles: Record<string, string> = {
  '/': 'Dashboard',
  '/tables': 'Table Management',
  '/orders': 'Orders',
  '/menu': 'New Order',
  '/kitchen': 'Kitchen Display',
  '/payments': 'Payments',
  '/inventory': 'Inventory',
  '/staff': 'Staff Management',
};

export default function AppLayout() {
  const location = useLocation();
  const title = Object.entries(titles).find(([path]) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)
  )?.[1] ?? 'CaféOS';

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
      <ToastContainer />
    </div>
  );
}
