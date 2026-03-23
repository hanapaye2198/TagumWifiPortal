export type PortalDevice = 'Mobile' | 'Desktop';

export type PortalPage = 'Home' | 'News' | 'Download';

export interface PortalVisitor {
    id: string;
    ip_address: string;
    device: PortalDevice;
    page: PortalPage;
    timestamp: string;
}

export interface AnalyticsMetrics {
    totalVisitorsToday: number;
    totalVisitorsWeek: number;
    totalPageViews: number;
}

export type PageFilter = 'all' | PortalPage;
export type DeviceFilter = 'all' | PortalDevice;
