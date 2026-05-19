import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'hot' | 'new' | 'sale' | 'outline';
  className?: string;
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest',
        variant === 'default' && 'bg-brand-100 text-brand-700',
        variant === 'hot' && 'bg-brand-600 text-white',
        variant === 'new' && 'bg-emerald-100 text-emerald-700',
        variant === 'sale' && 'bg-amber-100 text-amber-700',
        variant === 'outline' && 'border border-current bg-transparent',
        className
      )}
    >
      {children}
    </span>
  );
}
