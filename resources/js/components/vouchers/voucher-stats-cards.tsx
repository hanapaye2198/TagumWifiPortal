import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { CircleDot, Layers, Radio, XCircle, type LucideIcon } from 'lucide-react';

export interface VoucherStatsCardsProps {
    total: number;
    unused: number;
    active: number;
    expired: number;
}

function StatCard({
    title,
    value,
    icon: Icon,
    accent,
}: {
    title: string;
    value: number;
    icon: LucideIcon;
    accent: string;
}) {
    return (
        <Card className={cn('border-sidebar-border/70 dark:border-sidebar-border', accent)}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-muted-foreground text-sm font-medium">{title}</CardTitle>
                <Icon className="text-muted-foreground size-4" />
            </CardHeader>
            <CardContent>
                <p className="text-2xl font-bold tabular-nums tracking-tight">{value}</p>
            </CardContent>
        </Card>
    );
}

export function VoucherStatsCards({ total, unused, active, expired }: VoucherStatsCardsProps) {
    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard title="Total vouchers" value={total} icon={Layers} accent="" />
            <StatCard title="Unused" value={unused} icon={CircleDot} accent="" />
            <StatCard title="Active" value={active} icon={Radio} accent="" />
            <StatCard title="Expired" value={expired} icon={XCircle} accent="" />
        </div>
    );
}
