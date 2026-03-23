import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { AdminTransaction, TransactionStatus } from '@/types/transaction';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Transactions', href: '/admin/transactions' },
];

function formatPeso(amount: number): string {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(amount);
}

function formatWhen(iso: string): string {
    try {
        return new Date(iso).toLocaleString('en-PH', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    } catch {
        return iso;
    }
}

function statusBadgeVariant(status: TransactionStatus): 'default' | 'secondary' | 'destructive' | 'outline' {
    switch (status) {
        case 'paid':
            return 'default';
        case 'pending':
            return 'secondary';
        case 'failed':
            return 'destructive';
        case 'paid_pending_inventory':
            return 'outline';
        default:
            return 'outline';
    }
}

type PageProps = { transactions: AdminTransaction[] };

export default function Transactions() {
    const { transactions } = usePage<PageProps>().props;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transactions" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">Transactions</h1>
                    <p className="text-muted-foreground max-w-2xl text-sm">
                        GatewayHub payment records and voucher assignment. Webhook updates status; successful payments pull from
                        unused inventory.
                    </p>
                </div>

                <Card className="border-sidebar-border/70 dark:border-sidebar-border shadow-xs">
                    <CardHeader>
                        <CardTitle>Recent transactions</CardTitle>
                        <CardDescription>Last 200 records (newest first).</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="border-sidebar-border/70 dark:border-sidebar-border overflow-hidden rounded-lg border">
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[960px] text-sm">
                                    <thead className="bg-muted/50">
                                        <tr className="border-sidebar-border/70 dark:border-sidebar-border border-b text-left">
                                            <th className="text-foreground px-4 py-3 font-medium">User</th>
                                            <th className="text-foreground px-4 py-3 font-medium">Amount</th>
                                            <th className="text-foreground px-4 py-3 font-medium">Method</th>
                                            <th className="text-foreground px-4 py-3 font-medium">Status</th>
                                            <th className="text-foreground px-4 py-3 font-medium">Voucher</th>
                                            <th className="text-foreground px-4 py-3 font-medium">Reference</th>
                                            <th className="text-foreground px-4 py-3 font-medium">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {transactions.length === 0 ? (
                                            <tr>
                                                <td colSpan={7} className="text-muted-foreground px-4 py-14 text-center">
                                                    No transactions yet. Initiate payments via the mobile API.
                                                </td>
                                            </tr>
                                        ) : (
                                            transactions.map((row) => (
                                                <tr
                                                    key={row.id}
                                                    className="border-sidebar-border/70 dark:border-sidebar-border border-b last:border-0"
                                                >
                                                    <td className="text-foreground max-w-[200px] truncate px-4 py-3 text-xs" title={row.user_identifier}>
                                                        {row.user_identifier}
                                                    </td>
                                                    <td className="text-foreground tabular-nums px-4 py-3">{formatPeso(row.amount)}</td>
                                                    <td className="text-muted-foreground px-4 py-3 capitalize">{row.payment_method}</td>
                                                    <td className="px-4 py-3">
                                                        <Badge variant={statusBadgeVariant(row.status)} className="whitespace-nowrap capitalize">
                                                            {row.status.replace(/_/g, ' ')}
                                                        </Badge>
                                                    </td>
                                                    <td className="text-foreground font-mono text-xs px-4 py-3">{row.voucher_code ?? '—'}</td>
                                                    <td className="text-muted-foreground font-mono text-xs px-4 py-3">{row.gateway_reference}</td>
                                                    <td className="text-muted-foreground whitespace-nowrap px-4 py-3">{formatWhen(row.created_at)}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
