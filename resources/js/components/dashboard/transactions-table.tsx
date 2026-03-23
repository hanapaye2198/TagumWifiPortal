import { Badge } from '@/components/ui/badge';
import type { DashboardTransaction, TransactionStatus } from '@/types/dashboard';

function formatPeso(amount: number): string {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(amount);
}

function formatDate(iso: string): string {
    try {
        return new Date(iso).toLocaleString('en-PH', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    } catch {
        return iso;
    }
}

function statusVariant(status: TransactionStatus): 'default' | 'destructive' | 'secondary' {
    switch (status) {
        case 'success':
            return 'default';
        case 'failed':
            return 'destructive';
        case 'pending':
            return 'secondary';
        default:
            return 'secondary';
    }
}

function statusLabel(status: TransactionStatus): string {
    switch (status) {
        case 'success':
            return 'Success';
        case 'failed':
            return 'Failed';
        case 'pending':
            return 'Pending';
        default:
            return status;
    }
}

export interface TransactionsTableProps {
    transactions: DashboardTransaction[];
}

export function TransactionsTable({ transactions }: TransactionsTableProps) {
    return (
        <div className="border-sidebar-border/70 dark:border-sidebar-border overflow-hidden rounded-lg border">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                    <thead className="bg-muted/50">
                        <tr className="border-sidebar-border/70 dark:border-sidebar-border border-b text-left">
                            <th className="text-foreground px-4 py-3 font-medium">Transaction ID</th>
                            <th className="text-foreground px-4 py-3 font-medium">Amount</th>
                            <th className="text-foreground px-4 py-3 font-medium">Payment Method</th>
                            <th className="text-foreground px-4 py-3 font-medium">Status</th>
                            <th className="text-foreground px-4 py-3 font-medium">Date</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="text-muted-foreground px-4 py-10 text-center">
                                    No transactions yet.
                                </td>
                            </tr>
                        ) : (
                            transactions.map((row) => (
                                <tr
                                    key={row.id}
                                    className="border-sidebar-border/70 dark:border-sidebar-border border-b last:border-0"
                                >
                                    <td className="text-foreground font-mono text-xs px-4 py-3">{row.id}</td>
                                    <td className="text-foreground tabular-nums px-4 py-3">{formatPeso(row.amount)}</td>
                                    <td className="text-muted-foreground px-4 py-3">{row.paymentMethod}</td>
                                    <td className="px-4 py-3">
                                        <Badge variant={statusVariant(row.status)}>{statusLabel(row.status)}</Badge>
                                    </td>
                                    <td className="text-muted-foreground whitespace-nowrap px-4 py-3">{formatDate(row.date)}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
