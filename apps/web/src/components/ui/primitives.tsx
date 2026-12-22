import { cn } from '@/lib/utils';

export function Badge({
  children,
  variant = 'default',
  className,
}: {
  children: React.ReactNode;
  variant?: 'default' | 'secondary' | 'success';
  className?: string;
}) {
  const styles = {
    default: 'bg-[#25D366] text-[#0B0F14]',
    secondary: 'bg-[#1B2631] text-[#91A0AE] border border-[#263341]',
    success: 'bg-[#25D366] text-[#0B0F14]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold',
        styles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Separator({ className }: { className?: string }) {
  return <div className={cn('h-px w-full bg-[#263341]', className)} />;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-[#1B2631]', className)} />;
}
