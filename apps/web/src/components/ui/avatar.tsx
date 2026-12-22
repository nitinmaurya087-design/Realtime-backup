import { cn } from '@/lib/utils';

export function Avatar({
  name,
  online,
  ring,
  size = 'md',
  className,
}: {
  name: string;
  online?: boolean;
  ring?: 'unviewed' | 'viewed' | 'none';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-11 h-11 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
  };

  const ringClass =
    ring === 'unviewed'
      ? 'ring-2 ring-[#25D366] ring-offset-2 ring-offset-[#10161D]'
      : ring === 'viewed'
        ? 'ring-2 ring-[#263341] ring-offset-2 ring-offset-[#10161D]'
        : '';

  return (
    <div className={cn('relative inline-flex shrink-0', className)}>
      <div
        className={cn(
          'rounded-full bg-[#1B2631] border border-[#263341] text-[#E8EDF2] font-semibold flex items-center justify-center select-none',
          sizes[size],
          ringClass,
        )}
      >
        {name.slice(0, 2).toUpperCase()}
      </div>
      {online && (
        <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#25D366] border-2 border-[#10161D]" />
      )}
    </div>
  );
}
