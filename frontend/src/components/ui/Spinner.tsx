import { Loader2 } from 'lucide-react';

export default function Spinner({ size = 24, className = '' }: { size?: number; className?: string }) {
  return <Loader2 size={size} className={`animate-spin text-accent ${className}`} />;
}

export function PageLoader({ message }: { message?: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <Spinner size={32} />
      {message && <p className="text-sm text-text-muted">{message}</p>}
    </div>
  );
}
