import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { RevenuePoint } from '@/types/dashboard';

function formatPeso(amount: number): string {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
}

export interface RevenueChartProps {
    data: RevenuePoint[];
    title?: string;
    description?: string;
}

export function RevenueChart({
    data,
    title = 'Revenue (this week)',
    description = 'Daily gross revenue from voucher sales and top-ups',
}: RevenueChartProps) {
    const max = Math.max(...data.map((d) => d.amount), 1);

    return (
        <Card className="border-sidebar-border/70 dark:border-sidebar-border flex flex-col">
            <CardHeader>
                <CardTitle className="text-lg">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="border-sidebar-border/70 dark:border-sidebar-border flex h-[220px] gap-2 rounded-lg border bg-muted/20 p-4">
                    {data.map((point) => {
                        const heightPct = (point.amount / max) * 100;
                        return (
                            <div key={point.label} className="flex min-h-0 min-w-0 flex-1 flex-col justify-end">
                                <div className="flex min-h-0 flex-1 flex-col justify-end">
                                    <div
                                        className="bg-primary/80 hover:bg-primary w-full rounded-t-md transition-colors"
                                        style={{ height: `${Math.max(heightPct, 6)}%` }}
                                        title={`${point.label}: ${formatPeso(point.amount)}`}
                                    />
                                </div>
                                <span className="text-muted-foreground mt-2 truncate text-center text-[10px] font-medium sm:text-xs">
                                    {point.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
