import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' };

export default function Modal({ open, onClose, title, children, size = 'md', className }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className="fixed inset-0 z-50 m-auto border-none bg-transparent p-4 backdrop:bg-black/40 backdrop:backdrop-blur-sm"
    >
      <div className={cn('animate-fade-in rounded-2xl border border-border bg-white p-6 shadow-xl', sizes[size], className)}>
        {title && (
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-text">{title}</h2>
            <button onClick={onClose} className="rounded-lg p-1 hover:bg-surface-dark">
              <X size={18} />
            </button>
          </div>
        )}
        {children}
      </div>
    </dialog>
  );
}
