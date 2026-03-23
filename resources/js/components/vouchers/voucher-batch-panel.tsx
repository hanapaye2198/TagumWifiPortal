import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { labelForDuration, shortBatchId, type VoucherBatchSummary } from '@/types/voucher';
import { Package } from 'lucide-react';

function formatPeso(amount: number): string {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
    }).format(amount);
}

function formatCreated(iso: string): string {
    try {
        return new Date(iso).toLocaleString('en-PH', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    } catch {
        return iso;
    }
}

export interface VoucherBatchPanelProps {
    batches: VoucherBatchSummary[];
}

export function VoucherBatchPanel({ batches }: VoucherBatchPanelProps) {
    if (batches.length === 0) {
        return null;
    }

    return (
        <Card className="border-sidebar-border/70 dark:border-sidebar-border shadow-xs">
            <CardHeader>
                <div className="flex items-center gap-2">
                    <Package className="text-muted-foreground size-5" />
                    <div>
                        <CardTitle className="text-lg">Batch inventory</CardTitle>
                        <CardDescription>
                            Each bulk generation is one batch. Used = activated or finished; remaining = still in pool (unused).
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] text-sm">
                        <thead className="bg-muted/50">
                            <tr className="border-sidebar-border/70 dark:border-sidebar-border border-b text-left">
                                <th className="text-foreground px-3 py-2 font-medium">Batch</th>
                                <th className="text-foreground px-3 py-2 font-medium">Created</th>
                                <th className="text-foreground px-3 py-2 font-medium">Duration</th>
                                <th className="text-foreground px-3 py-2 font-medium">Price</th>
                                <th className="text-foreground px-3 py-2 font-medium">Total</th>
                                <th className="text-foreground px-3 py-2 font-medium">Remaining</th>
                                <th className="text-foreground px-3 py-2 font-medium">Used</th>
                            </tr>
                        </thead>
                        <tbody>
                            {batches.map((b) => {
                                const used = b.active + b.expired;
                                return (
                                    <tr
                                        key={b.batch_id}
                                        className="border-sidebar-border/70 dark:border-sidebar-border border-b last:border-0"
                                    >
                                        <td className="text-foreground font-mono text-xs px-3 py-2" title={b.batch_id}>
                                            {shortBatchId(b.batch_id)}
                                        </td>
                                        <td className="text-muted-foreground whitespace-nowrap px-3 py-2">{formatCreated(b.created_at)}</td>
                                        <td className="text-muted-foreground px-3 py-2">{labelForDuration(b.duration)}</td>
                                        <td className="text-foreground tabular-nums px-3 py-2">{formatPeso(b.price)}</td>
                                        <td className="text-foreground tabular-nums px-3 py-2">{b.total}</td>
                                        <td className="text-foreground tabular-nums px-3 py-2">{b.unused}</td>
                                        <td className="text-foreground tabular-nums px-3 py-2">{used}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
}
