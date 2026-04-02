import { clsx, type ClassValue } from 'clsx';
export function cn(...inputs: ClassValue[]) { return clsx(inputs); }

export function formatCurrency(amount: number | string): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(amount));
}

export function formatTime(date: string): string {
  return new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatRelativeTime(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return formatDate(date);
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    AVAILABLE: 'bg-success/15 text-success',
    OCCUPIED: 'bg-accent/15 text-accent-dark',
    RESERVED: 'bg-preparing/15 text-preparing',
    CLEANING: 'bg-warning/15 text-warning',
    OUT_OF_ORDER: 'bg-danger/15 text-danger',
    DRAFT: 'bg-gray-100 text-gray-600',
    CONFIRMED: 'bg-preparing/15 text-preparing',
    PREPARING: 'bg-warning/15 text-warning',
    READY: 'bg-success/15 text-success',
    SERVED: 'bg-served/15 text-served',
    COMPLETED: 'bg-gray-100 text-gray-500',
    CANCELLED: 'bg-danger/15 text-danger',
    PENDING: 'bg-gray-100 text-gray-600',
  };
  return map[status] ?? 'bg-gray-100 text-gray-600';
}

export function getOrderStatusIcon(status: string): string {
  const map: Record<string, string> = {
    DRAFT: '📝', CONFIRMED: '✅', PREPARING: '🔥',
    READY: '🔔', SERVED: '🍽️', COMPLETED: '✓', CANCELLED: '✕',
  };
  return map[status] ?? '•';
}
