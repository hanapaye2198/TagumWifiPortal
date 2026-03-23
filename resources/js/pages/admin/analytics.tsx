import { VisitorTable } from '@/components/analytics/visitor-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import {
    type AnalyticsMetrics,
    type DeviceFilter,
    type PageFilter,
    type PortalVisitor,
} from '@/types/analytics';
import { Head } from '@inertiajs/react';
import { BarChart3, Eye, Users } from 'lucide-react';
import { useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'Analytics', href: '/analytics' },
];

const INITIAL_METRICS: AnalyticsMetrics = {
    totalVisitorsToday: 184,
    totalVisitorsWeek: 1203,
    totalPageViews: 4521,
};

const SAMPLE_VISITORS: PortalVisitor[] = [
    {
        id: '1',
        ip_address: '192.168.10.42',
        device: 'Mobile',
        page: 'Home',
        timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    },
    {
        id: '2',
        ip_address: '10.0.4.18',
        device: 'Desktop',
        page: 'News',
        timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    },
    {
        id: '3',
        ip_address: '192.168.11.2',
        device: 'Mobile',
        page: 'Download',
        timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    },
    {
        id: '4',
        ip_address: '10.0.8.99',
        device: 'Mobile',
        page: 'Home',
        timestamp: new Date(Date.now() - 1000 * 60 * 200).toISOString(),
    },
    {
        id: '5',
        ip_address: '172.16.0.14',
        device: 'Desktop',
        page: 'News',
        timestamp: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
    },
    {
        id: '6',
        ip_address: '192.168.50.7',
        device: 'Desktop',
        page: 'Download',
        timestamp: new Date(Date.now() - 1000 * 60 * 400).toISOString(),
    },
];

const PAGE_FILTERS: { value: PageFilter; label: string }[] = [
    { value: 'all', label: 'All pages' },
    { value: 'Home', label: 'Home' },
    { value: 'News', label: 'News' },
    { value: 'Download', label: 'Download' },
];

const DEVICE_FILTERS: { value: DeviceFilter; label: string }[] = [
    { value: 'all', label: 'All devices' },
    { value: 'Mobile', label: 'Mobile' },
    { value: 'Desktop', label: 'Desktop' },
];

export default function Analytics() {
    const [metrics] = useState<AnalyticsMetrics>(INITIAL_METRICS);
    const [visitors] = useState<PortalVisitor[]>(SAMPLE_VISITORS);
    const [pageFilter, setPageFilter] = useState<PageFilter>('all');
    const [deviceFilter, setDeviceFilter] = useState<DeviceFilter>('all');

    const filteredVisitors = useMemo(() => {
        return visitors.filter((v) => {
            if (pageFilter !== 'all' && v.page !== pageFilter) {
                return false;
            }
            if (deviceFilter !== 'all' && v.device !== deviceFilter) {
                return false;
            }
            return true;
        });
    }, [visitors, pageFilter, deviceFilter]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Analytics" />
            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
                    <p className="text-muted-foreground text-sm">
                        Portal traffic overview (mock data — WiFi captive portal visitors).
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <Card className="border-sidebar-border/70 dark:border-sidebar-border shadow-xs">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Visitors today</CardTitle>
                            <Users className="text-muted-foreground size-4" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold tabular-nums">{metrics.totalVisitorsToday}</div>
                            <CardDescription className="mt-1">Unique sessions (mock)</CardDescription>
                        </CardContent>
                    </Card>
                    <Card className="border-sidebar-border/70 dark:border-sidebar-border shadow-xs">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Visitors this week</CardTitle>
                            <BarChart3 className="text-muted-foreground size-4" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold tabular-nums">{metrics.totalVisitorsWeek}</div>
                            <CardDescription className="mt-1">Rolling 7 days (mock)</CardDescription>
                        </CardContent>
                    </Card>
                    <Card className="border-sidebar-border/70 dark:border-sidebar-border shadow-xs sm:col-span-2 lg:col-span-1">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total page views</CardTitle>
                            <Eye className="text-muted-foreground size-4" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold tabular-nums">{metrics.totalPageViews}</div>
                            <CardDescription className="mt-1">All portal pages (mock)</CardDescription>
                        </CardContent>
                    </Card>
                </div>

                <Card className="border-sidebar-border/70 dark:border-sidebar-border shadow-xs">
                    <CardHeader>
                        <CardTitle>Recent visits</CardTitle>
                        <CardDescription>Filter the log by page or device.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
                            <div className="space-y-2">
                                <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">Page</p>
                                <div className="flex flex-wrap gap-2">
                                    {PAGE_FILTERS.map(({ value, label }) => (
                                        <Button
                                            key={value}
                                            type="button"
                                            size="sm"
                                            variant={pageFilter === value ? 'default' : 'outline'}
                                            onClick={() => setPageFilter(value)}
                                        >
                                            {label}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
                                    Device
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {DEVICE_FILTERS.map(({ value, label }) => (
                                        <Button
                                            key={value}
                                            type="button"
                                            size="sm"
                                            variant={deviceFilter === value ? 'default' : 'outline'}
                                            onClick={() => setDeviceFilter(value)}
                                        >
                                            {label}
                                        </Button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <VisitorTable visitors={filteredVisitors} />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
