import { ConnectionsTable } from '@/components/dashboard/connections-table';
import { MetricCard } from '@/components/dashboard/metric-card';
import { RevenueChart } from '@/components/dashboard/revenue-chart';
import { TransactionsTable } from '@/components/dashboard/transactions-table';
import Heading from '@/components/heading';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type {
    DashboardConnection,
    DashboardTransaction,
    RevenuePoint,
} from '@/types/dashboard';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    Banknote,
    Globe,
    Newspaper,
    Ticket,
    TrendingUp,
    Users,
    XCircle,
    ArrowUpRight,
    CreditCard,
    Wifi,
    Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

function formatPeso(amount: number): string {
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

function formatInt(n: number): string {
    return new Intl.NumberFormat('en-PH').format(n);
}

const initialRevenueSeries: RevenuePoint[] = [
    { label: 'Mon', amount: 11820 },
    { label: 'Tue', amount: 14250 },
    { label: 'Wed', amount: 9840 },
    { label: 'Thu', amount: 16540 },
    { label: 'Fri', amount: 20110 },
    { label: 'Sat', amount: 22890 },
    { label: 'Sun', amount: 18970 },
];

const initialTransactions: DashboardTransaction[] = [
    {
        id: 'TXN-2025-03-23-8841',
        amount: 50,
        paymentMethod: 'GCash',
        status: 'success',
        date: '2025-03-23T14:32:11.000Z',
    },
    {
        id: 'TXN-2025-03-23-8837',
        amount: 100,
        paymentMethod: 'Maya',
        status: 'success',
        date: '2025-03-23T14:28:44.000Z',
    },
    {
        id: 'TXN-2025-03-23-8832',
        amount: 20,
        paymentMethod: 'Coins',
        status: 'pending',
        date: '2025-03-23T14:15:02.000Z',
    },
    {
        id: 'TXN-2025-03-23-8829',
        amount: 50,
        paymentMethod: 'GCash',
        status: 'failed',
        date: '2025-03-23T14:02:19.000Z',
    },
    {
        id: 'TXN-2025-03-23-8815',
        amount: 200,
        paymentMethod: 'GCash',
        status: 'success',
        date: '2025-03-23T13:47:55.000Z',
    },
    {
        id: 'TXN-2025-03-23-8804',
        amount: 50,
        paymentMethod: 'Maya',
        status: 'success',
        date: '2025-03-23T13:31:08.000Z',
    },
    {
        id: 'TXN-2025-03-23-8798',
        amount: 100,
        paymentMethod: 'Coins',
        status: 'success',
        date: '2025-03-23T13:12:41.000Z',
    },
    {
        id: 'TXN-2025-03-23-8786',
        amount: 20,
        paymentMethod: 'Maya',
        status: 'success',
        date: '2025-03-23T12:58:33.000Z',
    },
];

const initialConnections: DashboardConnection[] = [
    {
        id: 'c1',
        ipAddress: '192.168.5.112',
        voucherCode: 'TAG-7K2M-9PQR',
        device: 'Android 14 · Chrome',
        timeConnected: '2025-03-23T14:35:02.000Z',
    },
    {
        id: 'c2',
        ipAddress: '192.168.5.88',
        voucherCode: 'TAG-3N8L-WX4Y',
        device: 'iPhone · Safari',
        timeConnected: '2025-03-23T14:33:51.000Z',
    },
    {
        id: 'c3',
        ipAddress: '192.168.5.201',
        voucherCode: 'TAG-9F1C-2HJK',
        device: 'Windows 11 · Edge',
        timeConnected: '2025-03-23T14:31:14.000Z',
    },
    {
        id: 'c4',
        ipAddress: '192.168.5.44',
        voucherCode: 'TAG-5R6T-8VBN',
        device: 'macOS · Chrome',
        timeConnected: '2025-03-23T14:29:40.000Z',
    },
    {
        id: 'c5',
        ipAddress: '192.168.5.167',
        voucherCode: 'TAG-4D2S-6QWE',
        device: 'Android 13 · Samsung Internet',
        timeConnected: '2025-03-23T14:26:09.000Z',
    },
    {
        id: 'c6',
        ipAddress: '192.168.5.19',
        voucherCode: 'TAG-8Y4U-1IOP',
        device: 'iPadOS · Safari',
        timeConnected: '2025-03-23T14:22:33.000Z',
    },
    {
        id: 'c7',
        ipAddress: '192.168.5.230',
        voucherCode: 'TAG-2A5G-7ZXC',
        device: 'Linux · Firefox',
        timeConnected: '2025-03-23T14:18:57.000Z',
    },
];

export default function Dashboard() {
    const [revenueToday] = useState(12450);
    const [activeUsers] = useState(847);
    const [activeVouchers] = useState(3240);
    const [successfulTransactions] = useState(1892);
    const [revenueWeek] = useState(84320);
    const [expiredVouchers] = useState(412);
    const [failedTransactions] = useState(23);
    const [pendingNews] = useState(7);

    const [revenueSeries] = useState<RevenuePoint[]>(initialRevenueSeries);
    const [transactions] = useState<DashboardTransaction[]>(initialTransactions);
    const [connections] = useState<DashboardConnection[]>(initialConnections);

    const weekTotalFromSeries = useMemo(
        () => revenueSeries.reduce((sum, p) => sum + p.amount, 0),
        [revenueSeries],
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-8 p-6 bg-gradient-to-b from-background to-muted/5">
                <Heading
                    title="Operations Dashboard"
                    description="Real-time insights into WiFi vouchers, payments, and active sessions"
                    className="animate-in fade-in slide-in-from-top-4 duration-500"
                />

                <section aria-label="Primary metrics">
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        <MetricCard
                            title="Total revenue today"
                            value={formatPeso(revenueToday)}
                            description="Gross from voucher sales & top-ups"
                            icon={Banknote}
                            trend={12.5}
                            trendLabel="vs yesterday"
                        />
                        <MetricCard
                            title="Active users"
                            value={formatInt(activeUsers)}
                            description="Currently online"
                            icon={Users}
                            trend={8.2}
                            trendLabel="vs last hour"
                        />
                        <MetricCard
                            title="Active vouchers"
                            value={formatInt(activeVouchers)}
                            description="Redeemed & in grace period"
                            icon={Ticket}
                            trend={-3.1}
                            trendLabel="vs yesterday"
                        />
                        <MetricCard
                            title="Successful transactions"
                            value={formatInt(successfulTransactions)}
                            description="Last 24 hours"
                            icon={TrendingUp}
                            trend={23.8}
                            trendLabel="vs yesterday"
                        />
                    </div>
                </section>

                <section aria-label="Secondary metrics">
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        <MetricCard
                            title="Total revenue this week"
                            value={formatPeso(revenueWeek)}
                            description={`Chart series sum: ${formatPeso(weekTotalFromSeries)}`}
                            icon={Activity}
                            variant="secondary"
                        />
                        <MetricCard
                            title="Expired vouchers"
                            value={formatInt(expiredVouchers)}
                            description="Last 7 days"
                            icon={XCircle}
                            variant="warning"
                        />
                        <MetricCard
                            title="Failed transactions"
                            value={formatInt(failedTransactions)}
                            description="Requires follow-up"
                            icon={AlertCircle}
                            variant="danger"
                        />
                        <MetricCard
                            title="Pending news"
                            value={formatInt(pendingNews)}
                            description="Awaiting moderation"
                            icon={Newspaper}
                            variant="info"
                        />
                    </div>
                </section>

                <section aria-label="Revenue chart" className="grid gap-6 lg:grid-cols-3">
                    <div className="lg:col-span-2 animate-in fade-in slide-in-from-left-4 duration-500 delay-100">
                        <RevenueChart data={revenueSeries} />
                    </div>
                    <Card className="border-border/50 dark:border-border/50 bg-gradient-to-br from-card to-muted/20 shadow-lg hover:shadow-xl transition-all duration-300 animate-in fade-in slide-in-from-right-4 duration-500 delay-150">
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-lg font-semibold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                                    Payment Distribution
                                </CardTitle>
                                <CreditCard className="h-5 w-5 text-muted-foreground" />
                            </div>
                            <CardDescription>Share of successful transactions</CardDescription>
                        </CardHeader>
                        <div className="space-y-6 px-6 pb-6">
                            <div className="space-y-4">
                                <div className="flex items-center gap-3 group cursor-pointer hover:bg-muted/50 p-2 rounded-lg transition-all duration-200">
                                    <div className="relative">
                                        <span className="bg-gradient-to-r from-primary to-primary/60 h-3 w-3 shrink-0 rounded-full ring-2 ring-primary/20 group-hover:ring-primary/30 transition-all" />
                                    </div>
                                    <span className="flex-1 text-sm font-medium">GCash</span>
                                    <span className="text-foreground font-bold tabular-nums">52%</span>
                                    <ArrowUpRight className="h-4 w-4 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                                <div className="flex items-center gap-3 group cursor-pointer hover:bg-muted/50 p-2 rounded-lg transition-all duration-200">
                                    <div className="relative">
                                        <span className="bg-gradient-to-r from-blue-500 to-blue-400 h-3 w-3 shrink-0 rounded-full ring-2 ring-blue-500/20 group-hover:ring-blue-500/30 transition-all" />
                                    </div>
                                    <span className="flex-1 text-sm font-medium">Maya</span>
                                    <span className="text-foreground font-bold tabular-nums">31%</span>
                                    <ArrowUpRight className="h-4 w-4 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                                <div className="flex items-center gap-3 group cursor-pointer hover:bg-muted/50 p-2 rounded-lg transition-all duration-200">
                                    <div className="relative">
                                        <span className="bg-gradient-to-r from-amber-500 to-amber-400 h-3 w-3 shrink-0 rounded-full ring-2 ring-amber-500/20 group-hover:ring-amber-500/30 transition-all" />
                                    </div>
                                    <span className="flex-1 text-sm font-medium">Coins</span>
                                    <span className="text-foreground font-bold tabular-nums">17%</span>
                                    <ArrowUpRight className="h-4 w-4 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>

                            {/* Progress bars */}
                            <div className="space-y-2 pt-2">
                                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-primary to-primary/80 rounded-full transition-all duration-1000" style={{ width: '52%' }} />
                                </div>
                                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-1000 delay-100" style={{ width: '31%' }} />
                                </div>
                                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-1000 delay-200" style={{ width: '17%' }} />
                                </div>
                            </div>

                            <p className="text-muted-foreground border-t border-border/50 pt-4 text-xs flex items-center gap-2">
                                <Zap className="h-3 w-3" />
                                Replace with API-driven splits when backend is ready
                            </p>
                        </div>
                    </Card>
                </section>

                <section aria-label="Tables" className="grid gap-6 xl:grid-cols-2">
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                        <div className="flex items-center gap-2 group">
                            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/15 transition-colors">
                                <Globe className="size-4 text-primary" />
                            </div>
                            <h3 className="text-foreground text-sm font-semibold tracking-tight">Recent transactions</h3>
                            <div className="flex-1" />
                            <span className="text-xs text-muted-foreground">Last 24 hours</span>
                        </div>
                        <TransactionsTable transactions={transactions} />
                    </div>
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
                        <div className="flex items-center gap-2 group">
                            <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/15 transition-colors">
                                <Wifi className="size-4 text-primary" />
                            </div>
                            <h3 className="text-foreground text-sm font-semibold tracking-tight">Active connections</h3>
                            <div className="flex-1" />
                            <span className="text-xs text-muted-foreground">Live now</span>
                        </div>
                        <ConnectionsTable connections={connections} />
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
