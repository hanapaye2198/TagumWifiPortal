import { cn } from '@/lib/utils';
import type { VoucherStatus } from '@/types/voucher';

const statusStyles: Record<VoucherStatus, string> = {
    unused:
        'border-muted-foreground/30 bg-muted/80 text-muted-foreground dark:border-zinc-600 dark:bg-zinc-800/80 dark:text-zinc-300',
    active:
        'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-400',
    expired: 'border-red-500/40 bg-red-500/10 text-red-700 dark:border-red-500/35 dark:bg-red-500/15 dark:text-red-400',
};

export interface StatusBadgeProps {
    status: VoucherStatus;
    className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize',
                statusStyles[status],
                className,
            )}
        >
            {status}
        </span>
    );
}
