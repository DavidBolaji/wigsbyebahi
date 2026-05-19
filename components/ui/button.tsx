'use client';

import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
          variant === 'default' && 'bg-brand-600 text-white hover:bg-brand-700 rounded-full shadow-sm',
          variant === 'outline' && 'border border-gray-200 bg-white text-gray-900 hover:bg-gray-50 rounded-full',
          variant === 'ghost' && 'bg-transparent text-gray-700 hover:bg-gray-100 rounded-full',
          variant === 'secondary' && 'bg-brand-50 text-brand-700 hover:bg-brand-100 rounded-full',
          variant === 'destructive' && 'bg-red-500 text-white hover:bg-red-600 rounded-full',
          size === 'sm' && 'px-4 py-2 text-xs',
          size === 'md' && 'px-5 py-3 text-sm',
          size === 'lg' && 'px-7 py-3.5 text-base',
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';
export { Button };
