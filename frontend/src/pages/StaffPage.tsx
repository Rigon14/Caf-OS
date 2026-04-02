import { useQuery } from '@tanstack/react-query';
import { usersApi } from '@/api/endpoints';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { PageLoader } from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import { formatDate } from '@/lib/utils';

const roleColors: Record<string, string> = {
  ADMIN: 'bg-danger/10 text-danger',
  MANAGER: 'bg-served/10 text-served',
  WAITER: 'bg-preparing/10 text-preparing',
  BARISTA: 'bg-warning/10 text-warning',
  CASHIER: 'bg-success/10 text-success',
};

export default function StaffPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['staff'],
    queryFn: async () => (await usersApi.getAll()).data.data.users,
    staleTime: 60000,
  });

  if (isLoading) return <PageLoader message="Loading staff..." />;
  if (!data || data.length === 0) return <EmptyState icon="👥" title="No staff members" />;

  return (
    <div className="animate-fade-in">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((user) => (
          <Card key={user.id} className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent text-lg font-bold text-white">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1">
              <h3 className="text-sm font-bold text-text">{user.name}</h3>
              <p className="text-xs text-text-muted">{user.email}</p>
              <div className="mt-2 flex items-center gap-2">
                <Badge className={roleColors[user.role] ?? 'bg-surface text-text-muted'}>
                  {user.role}
                </Badge>
                <Badge className={user.isActive ? 'bg-success/10 text-success' : 'bg-surface text-text-muted'}>
                  {user.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-text-muted">Joined {formatDate(user.createdAt)}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
