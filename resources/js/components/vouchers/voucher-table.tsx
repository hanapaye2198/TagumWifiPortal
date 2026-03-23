import { StatusBadge } from '@/components/vouchers/status-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    formatExpiryAt,
    labelForDuration,
    shortBatchId,
    type Voucher,
} from '@/types/voucher';
import { Ban, Eye, Play, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';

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

function formatAssigned(iso: string | null): string {
    if (iso === null) {
        return '—';
    }
    return formatCreated(iso);
}

export interface VoucherTableProps {
    vouchers: Voucher[];
    emptyMessage: string;
    onActivate: (id: string) => void;
    onExpire: (id: string) => void;
    onDelete: (id: string) => void;
}

export function VoucherTable({ vouchers, emptyMessage, onActivate, onExpire, onDelete }: VoucherTableProps) {
    const [detailId, setDetailId] = useState<string | null>(null);
    const [pendingDelete, setPendingDelete] = useState<Voucher | null>(null);

    const detail = useMemo(() => vouchers.find((v) => v.id === detailId) ?? null, [vouchers, detailId]);

    const confirmDelete = () => {
        if (pendingDelete) {
            onDelete(pendingDelete.id);
            if (detailId === pendingDelete.id) {
                setDetailId(null);
            }
            setPendingDelete(null);
        }
    };

    return (
        <>
            <div className="border-sidebar-border/70 dark:border-sidebar-border overflow-hidden rounded-lg border">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1280px] text-sm">
                        <thead className="bg-muted/50">
                            <tr className="border-sidebar-border/70 dark:border-sidebar-border border-b text-left">
                                <th className="text-foreground px-4 py-3 font-medium">Code</th>
                                <th className="text-foreground px-4 py-3 font-medium">Batch</th>
                                <th className="text-foreground px-4 py-3 font-medium">Duration</th>
                                <th className="text-foreground px-4 py-3 font-medium">Price</th>
                                <th className="text-foreground px-4 py-3 font-medium">Status</th>
                                <th className="text-foreground px-4 py-3 font-medium">Created</th>
                                <th className="text-foreground px-4 py-3 font-medium">Expiry</th>
                                <th className="text-foreground px-4 py-3 font-medium">Assigned to</th>
                                <th className="text-foreground px-4 py-3 font-medium">Assigned</th>
                                <th className="text-foreground px-4 py-3 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {vouchers.length === 0 ? (
                                <tr>
                                    <td colSpan={10} className="text-muted-foreground px-4 py-14 text-center text-sm">
                                        {emptyMessage}
                                    </td>
                                </tr>
                            ) : (
                                vouchers.map((row) => (
                                    <tr
                                        key={row.id}
                                        className="border-sidebar-border/70 dark:border-sidebar-border border-b last:border-0"
                                    >
                                        <td className="text-foreground px-4 py-3">
                                            <span className="font-mono text-sm font-semibold tracking-wide">{row.code}</span>
                                        </td>
                                        <td className="text-muted-foreground px-4 py-3">
                                            <span className="font-mono text-xs" title={row.batch_id}>
                                                {shortBatchId(row.batch_id)}
                                            </span>
                                        </td>
                                        <td className="text-muted-foreground px-4 py-3">{labelForDuration(row.duration)}</td>
                                        <td className="text-foreground tabular-nums px-4 py-3">{formatPeso(row.price)}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={row.status} />
                                        </td>
                                        <td className="text-muted-foreground whitespace-nowrap px-4 py-3">{formatCreated(row.created_at)}</td>
                                        <td className="text-muted-foreground whitespace-nowrap px-4 py-3">{formatExpiryAt(row.expires_at)}</td>
                                        <td className="text-muted-foreground max-w-[140px] truncate px-4 py-3 text-xs" title={row.assigned_to ?? ''}>
                                            {row.assigned_to ?? '—'}
                                        </td>
                                        <td className="text-muted-foreground whitespace-nowrap px-4 py-3">{formatAssigned(row.assigned_at)}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap justify-end gap-1">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    className="h-8 px-2"
                                                    title="View details"
                                                    onClick={() => setDetailId(row.id)}
                                                >
                                                    <Eye className="size-4" />
                                                    <span className="sr-only">View</span>
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-8 px-2"
                                                    title="Activate session (single-use)"
                                                    disabled={row.status !== 'unused'}
                                                    onClick={() => onActivate(row.id)}
                                                >
                                                    <Play className="size-4" />
                                                    <span className="sr-only">Activate</span>
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-8 px-2"
                                                    title="Expire session"
                                                    disabled={row.status !== 'active'}
                                                    onClick={() => onExpire(row.id)}
                                                >
                                                    <Ban className="size-4" />
                                                    <span className="sr-only">Expire</span>
                                                </Button>
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    className="text-destructive hover:text-destructive h-8 px-2"
                                                    title="Delete voucher"
                                                    onClick={() => setPendingDelete(row)}
                                                >
                                                    <Trash2 className="size-4" />
                                                    <span className="sr-only">Delete</span>
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Dialog
                open={detail !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setDetailId(null);
                    }
                }}
            >
                {detail ? (
                    <DialogContent className="border-sidebar-border/70 dark:border-sidebar-border max-w-lg duration-200 data-[state=open]:animate-in">
                        <DialogHeader>
                            <DialogTitle>Voucher details</DialogTitle>
                            <DialogDescription>
                                Single-use code. Once activated it cannot return to unused; once expired it cannot be reused.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 text-sm">
                            <div className="grid grid-cols-[minmax(0,120px)_1fr] gap-x-3 gap-y-2">
                                <span className="text-muted-foreground">Code</span>
                                <span className="text-foreground font-mono text-sm font-semibold tracking-wide">{detail.code}</span>
                                <span className="text-muted-foreground">Batch</span>
                                <span className="text-foreground font-mono text-xs break-all">{detail.batch_id}</span>
                                <span className="text-muted-foreground">Duration</span>
                                <span className="text-foreground">{labelForDuration(detail.duration)}</span>
                                <span className="text-muted-foreground">Price</span>
                                <span className="text-foreground">{formatPeso(detail.price)}</span>
                                <span className="text-muted-foreground">Status</span>
                                <StatusBadge status={detail.status} />
                                <span className="text-muted-foreground">Created</span>
                                <span className="text-foreground">{formatCreated(detail.created_at)}</span>
                                <span className="text-muted-foreground">Expires</span>
                                <span className="text-foreground">{formatExpiryAt(detail.expires_at)}</span>
                                <span className="text-muted-foreground">Assigned to</span>
                                <span className="text-foreground break-all">{detail.assigned_to ?? '—'}</span>
                                <span className="text-muted-foreground">Assigned at</span>
                                <span className="text-foreground">{formatAssigned(detail.assigned_at)}</span>
                            </div>
                        </div>
                        <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-end">
                            <Button type="button" variant="outline" onClick={() => setDetailId(null)}>
                                Close
                            </Button>
                            <Button
                                type="button"
                                disabled={detail.status !== 'unused'}
                                onClick={() => {
                                    onActivate(detail.id);
                                    setDetailId(null);
                                }}
                            >
                                Activate
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                disabled={detail.status !== 'active'}
                                onClick={() => {
                                    onExpire(detail.id);
                                    setDetailId(null);
                                }}
                            >
                                Expire now
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                ) : null}
            </Dialog>

            <Dialog open={pendingDelete !== null} onOpenChange={(open) => !open && setPendingDelete(null)}>
                <DialogContent className="border-sidebar-border/70 dark:border-sidebar-border sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Delete voucher?</DialogTitle>
                        <DialogDescription>
                            This removes{' '}
                            <span className="text-foreground font-mono font-semibold">{pendingDelete?.code ?? ''}</span> from the
                            list. This action cannot be undone in the mock UI.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button type="button" variant="outline" onClick={() => setPendingDelete(null)}>
                            Cancel
                        </Button>
                        <Button type="button" variant="destructive" onClick={confirmDelete}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
