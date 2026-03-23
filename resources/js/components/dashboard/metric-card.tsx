// components/dashboard/metric-card.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ArrowDown, ArrowUp, LucideIcon } from 'lucide-react';

interface MetricCardProps {
    title: string;
    value: string;
    description: string;
    icon: LucideIcon;
    trend?: number;
    trendLabel?: string;
    variant?: 'default' | 'secondary' | 'warning' | 'danger' | 'info';
}

const variantStyles = {
    default: 'from-card to-muted/20',
    secondary: 'from-slate-500/10 to-slate-500/5',
    warning: 'from-amber-500/10 to-amber-500/5',
    danger: 'from-red-500/10 to-red-500/5',
    info: 'from-blue-500/10 to-blue-500/5',
};

const iconVariantStyles = {
    default: 'bg-primary/10 text-primary',
    secondary: 'bg-slate-500/10 text-slate-500',
    warning: 'bg-amber-500/10 text-amber-500',
    danger: 'bg-red-500/10 text-red-500',
    info: 'bg-blue-500/10 text-blue-500',
};

export function MetricCard({
    title,
    value,
    description,
    icon: Icon,
    trend,
    trendLabel,
    variant = 'default'
}: MetricCardProps) {
    const isPositiveTrend = trend && trend > 0;
    const isNegativeTrend = trend && trend < 0;

    return (
        <Card className={cn(
            "border-border/50 bg-gradient-to-br shadow-lg hover:shadow-xl transition-all duration-300 group",
            variantStyles[variant]
        )}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                    {title}
                </CardTitle>
                <div className={cn(
                    "p-2 rounded-lg transition-all duration-300 group-hover:scale-110",
                    iconVariantStyles[variant]
                )}>
                    <Icon className="h-4 w-4" />
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold tracking-tight">{value}</div>
                <div className="flex items-center gap-2">
                    <CardDescription className="text-xs">{description}</CardDescription>
                    {trend !== undefined && (
                        <div className={cn(
                            "flex items-center gap-1 text-xs font-medium",
                            isPositiveTrend && "text-green-500",
                            isNegativeTrend && "text-red-500"
                        )}>
                            {isPositiveTrend && <ArrowUp className="h-3 w-3" />}
                            {isNegativeTrend && <ArrowDown className="h-3 w-3" />}
                            <span>{Math.abs(trend)}%</span>
                            {trendLabel && <span className="text-muted-foreground">{trendLabel}</span>}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
