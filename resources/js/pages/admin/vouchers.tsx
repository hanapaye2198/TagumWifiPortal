import { AssignmentFilterTabs } from '@/components/vouchers/assignment-filter-tabs';
import { DurationFilterTabs } from '@/components/vouchers/duration-filter-tabs';
import { FilterTabs } from '@/components/vouchers/filter-tabs';
import { VoucherBatchPanel } from '@/components/vouchers/voucher-batch-panel';
import { VoucherModal } from '@/components/vouchers/voucher-modal';
import { VoucherStatsCards } from '@/components/vouchers/voucher-stats-cards';
import { VoucherTable } from '@/components/vouchers/voucher-table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { Voucher } from '@/types/voucher';
import {
    summarizeBatches,
    type AssignmentFilter,
    type DurationFilter,
    type VoucherDurationKey,
    type VoucherFilter,
} from '@/types/voucher';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { CheckCircle2, TicketPlus } from 'lucide-react';
import { useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Vouchers', href: '/admin/vouchers' },
];

type PageProps = SharedData & {
    vouchers: Voucher[];
};

export default function Vouchers() {
    const { vouchers, flash } = usePage<PageProps>().props;
    const [statusFilter, setStatusFilter] = useState<VoucherFilter>('all');
    const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');
    const [assignmentFilter, setAssignmentFilter] = useState<AssignmentFilter>('all');
    const [generateOpen, setGenerateOpen] = useState(false);

    const stats = useMemo(() => {
        const unused = vouchers.filter((v) => v.status === 'unused').length;
        const active = vouchers.filter((v) => v.status === 'active').length;
        const expired = vouchers.filter((v) => v.status === 'expired').length;
        return {
            total: vouchers.length,
            unused,
            active,
            expired,
        };
    }, [vouchers]);

    const batchSummaries = useMemo(() => summarizeBatches(vouchers), [vouchers]);

    const filtered = useMemo(() => {
        let list = vouchers;
        if (statusFilter !== 'all') {
            list = list.filter((v) => v.status === statusFilter);
        }
        if (durationFilter !== 'all') {
            list = list.filter((v) => v.duration === durationFilter);
        }
        if (assignmentFilter === 'assigned') {
            list = list.filter((v) => v.assigned_to !== null);
        } else if (assignmentFilter === 'unassigned') {
            list = list.filter((v) => v.assigned_to === null);
        }
        return list;
    }, [vouchers, statusFilter, durationFilter, assignmentFilter]);

    const emptyMessage = useMemo(() => {
        if (vouchers.length === 0) {
            return 'No vouchers yet. Generate a batch to stock your inventory.';
        }
        if (filtered.length === 0) {
            return 'No vouchers match the current filters.';
        }
        return '';
    }, [vouchers.length, filtered.length]);

    const handleBulkGenerate = async (payload: { duration: VoucherDurationKey; price: number; quantity: number }) => {
        await new Promise<void>((resolve, reject) => {
            router.post(route('vouchers.bulk'), payload, {
                preserveScroll: true,
                onSuccess: () => resolve(),
                onError: () => reject(),
            });
        });
    };

    const handleActivate = (id: string) => {
        router.post(route('vouchers.activate', { voucher: id }), {}, { preserveScroll: true });
    };

    const handleExpire = (id: string) => {
        router.post(route('vouchers.expire', { voucher: id }), {}, { preserveScroll: true });
    };

    const handleDelete = (id: string) => {
        router.delete(route('vouchers.destroy', { voucher: id }), { preserveScroll: true });
    };

    const flashSuccess = flash?.success;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Voucher Management" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight">Voucher Management</h1>
                        <p className="text-muted-foreground max-w-2xl text-sm">
                            Inventory for prepaid WiFi: bulk-generate codes, track batches, and monitor assignments after
                            GatewayHub payments (unused pool until sold and redeemed).
                        </p>
                    </div>
                    <Button type="button" onClick={() => setGenerateOpen(true)} className="shrink-0 gap-2">
                        <TicketPlus className="size-4" />
                        Generate vouchers
                    </Button>
                </div>

                {flashSuccess ? (
                    <Alert className="border-emerald-500/35 bg-emerald-500/10 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-50">
                        <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                        <AlertTitle>Batch created</AlertTitle>
                        <AlertDescription>{flashSuccess}</AlertDescription>
                    </Alert>
                ) : null}

                <VoucherStatsCards
                    total={stats.total}
                    unused={stats.unused}
                    active={stats.active}
                    expired={stats.expired}
                />

                <VoucherBatchPanel batches={batchSummaries} />

                <div className="grid gap-4 lg:grid-cols-3">
                    <div className="space-y-3">
                        <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">Status</p>
                        <FilterTabs value={statusFilter} onChange={setStatusFilter} />
                    </div>
                    <div className="space-y-3">
                        <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">Duration</p>
                        <DurationFilterTabs value={durationFilter} onChange={setDurationFilter} />
                    </div>
                    <div className="space-y-3">
                        <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">Assignment</p>
                        <AssignmentFilterTabs value={assignmentFilter} onChange={setAssignmentFilter} />
                    </div>
                </div>

                <Card className="border-sidebar-border/70 dark:border-sidebar-border shadow-xs">
                    <CardHeader>
                        <CardTitle>Vouchers</CardTitle>
                        <CardDescription>
                            Payment assigns a code to a buyer (assigned_to) while status stays unused until the hotspot session
                            starts. Admin &quot;Activate&quot; simulates that redeem step.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <VoucherTable
                            vouchers={filtered}
                            emptyMessage={emptyMessage}
                            onActivate={handleActivate}
                            onExpire={handleExpire}
                            onDelete={handleDelete}
                        />
                    </CardContent>
                </Card>
            </div>

            <VoucherModal open={generateOpen} onOpenChange={setGenerateOpen} onSubmit={handleBulkGenerate} />
        </AppLayout>
    );
}
