import * as React from 'react';
import { cn } from '@/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'flex h-10 w-full rounded-lg border border-[#263341] bg-[#151D26] px-3.5 py-2 text-sm text-[#E8EDF2] placeholder:text-[#667684] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#25D366] disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = 'Input';
