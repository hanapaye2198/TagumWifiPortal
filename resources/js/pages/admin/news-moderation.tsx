import {
    ConfirmActionDialog,
    type ConfirmActionType,
} from '@/components/news-moderation/confirm-action-dialog';
import { NewsEditModal } from '@/components/news-moderation/news-edit-modal';
import { NewsTable } from '@/components/news-moderation/news-table';
import { NewsViewModal } from '@/components/news-moderation/news-view-modal';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { analyzeAllNewsItems } from '@/lib/news-moderation-detection';
import { type ModerationQualityFilter, type NewsFilter, type NewsItem } from '@/types/news-moderation';
import { Head } from '@inertiajs/react';
import {
    AlertCircle,
    FileText,
    Filter,
    Shield,
    Zap,
    TrendingUp,
    Clock,
    CheckCircle2,
    XCircle,
    Eye,
    Edit,
    RefreshCw
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'News Moderation', href: '/news-moderation' },
];

const SAMPLE_NEWS: NewsItem[] = [
    {
        id: '1',
        title: 'City hall schedules fiber inspection in Tagum North',
        content:
            'Municipal engineers will inspect aerial fiber lines along key roads starting next week. Residents may experience brief connectivity dips during work hours.',
        source: 'tagum-scraper / city-notices',
        url: 'https://example.com/news/tagum-fiber-inspection',
        image_url: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=1200&q=80',
        status: 'pending',
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    },
    {
        id: '2',
        title: 'Free WiFi kiosk opens near public market',
        content:
            'A new kiosk offers free 30-minute sessions for residents. Bandwidth is shared; please avoid large downloads during peak hours.',
        source: 'partner-feed / community',
        url: 'https://example.com/news/wifi-kiosk',
        image_url: null,
        status: 'pending',
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 50).toISOString(),
    },
    {
        id: '3',
        title: 'Weekend maintenance: core router upgrade',
        content:
            'Core routers will be upgraded Saturday 1:00–4:00 AM. Service may be intermittent in some barangays.',
        source: 'internal / ops',
        url: 'https://example.com/ops/maintenance-schedule',
        image_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&q=80',
        status: 'approved',
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    },
    {
        id: '4',
        title: 'Duplicate: fiber inspection (spam)',
        content: 'Repeated scrape of an older notice.',
        source: 'tagum-scraper / city-notices',
        url: 'https://example.com/news/duplicate',
        status: 'rejected',
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    },
    {
        id: '5',
        title: 'Legacy row with unknown status',
        content: 'Simulates API returning an unexpected status — no actions available.',
        source: 'legacy-import',
        status: 'archived',
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 100).toISOString(),
    },
    {
        id: '6',
        title: 'Fiber inspection notice (rescrape)',
        content:
            'Another scrape of the same municipal notice — URL matches item #1 for duplicate detection.',
        source: 'tagum-scraper / city-notices',
        url: 'https://example.com/news/tagum-fiber-inspection',
        image_url: null,
        status: 'pending',
        created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
        id: '7',
        title: 'CLICK HERE — Buy now for free money',
        content: 'Bad',
        source: 'suspicious-feed',
        url: 'https://bit.ly/fake-offer',
        image_url: null,
        status: 'pending',
        created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
    {
        id: '8',
        title: 'Weekend maintenance notice',
        content: 'Short',
        source: 'internal / ops',
        url: 'https://example.com/news/maintenance-short',
        status: 'pending',
        created_at: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    },
];

const STATUS_FILTER_OPTIONS: { value: NewsFilter; label: string; icon?: any }[] = [
    { value: 'all', label: 'All', icon: FileText },
    { value: 'pending', label: 'Pending', icon: Clock },
    { value: 'approved', label: 'Approved', icon: CheckCircle2 },
    { value: 'rejected', label: 'Rejected', icon: XCircle },
];

const MODERATION_FILTER_OPTIONS: { value: ModerationQualityFilter; label: string; icon?: any }[] = [
    { value: 'all', label: 'All', icon: Filter },
    { value: 'spam', label: 'Spam', icon: AlertCircle },
    { value: 'duplicates', label: 'Duplicates', icon: RefreshCw },
    { value: 'low_quality', label: 'Low quality', icon: TrendingUp },
];

const NETWORK_DELAY_MS = 400;

/** Set to `true` once to verify rollback + error alert (dev only). */
const SIMULATE_API_FAILURE = false;

export default function NewsModeration() {
    const [items, setItems] = useState<NewsItem[]>(SAMPLE_NEWS);
    const itemsRef = useRef(items);
    useEffect(() => {
        itemsRef.current = items;
    }, [items]);
    const [statusFilter, setStatusFilter] = useState<NewsFilter>('all');
    const [moderationFilter, setModerationFilter] = useState<ModerationQualityFilter>('all');
    const [viewing, setViewing] = useState<NewsItem | null>(null);
    const [editing, setEditing] = useState<NewsItem | null>(null);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [confirm, setConfirm] = useState<{ type: ConfirmActionType; item: NewsItem } | null>(null);

    const moderationById = useMemo(() => analyzeAllNewsItems(items), [items]);

    const filtered = useMemo(() => {
        let list = items;
        if (statusFilter !== 'all') {
            list = list.filter((n) => n.status === statusFilter);
        }
        if (moderationFilter !== 'all') {
            list = list.filter((n) => {
                const a = moderationById[n.id];
                if (!a) {
                    return false;
                }
                if (moderationFilter === 'spam') {
                    return a.spam.isSpam;
                }
                if (moderationFilter === 'duplicates') {
                    return a.duplicate.level !== 'none';
                }
                if (moderationFilter === 'low_quality') {
                    return a.qualityScore < 50;
                }
                return true;
            });
        }
        return list;
    }, [items, statusFilter, moderationFilter, moderationById]);

    // Calculate statistics
    const stats = useMemo(() => {
        const total = items.length;
        const pending = items.filter(i => i.status === 'pending').length;
        const approved = items.filter(i => i.status === 'approved').length;
        const rejected = items.filter(i => i.status === 'rejected').length;
        const spam = Object.values(moderationById).filter(m => m.spam.isSpam).length;
        const duplicates = Object.values(moderationById).filter(m => m.duplicate.level !== 'none').length;
        const lowQuality = Object.values(moderationById).filter(m => m.qualityScore < 50).length;

        return { total, pending, approved, rejected, spam, duplicates, lowQuality };
    }, [items, moderationById]);

    const handleViewDuplicate = (peerId: string) => {
        const peer = items.find((i) => i.id === peerId);
        if (peer) {
            setViewing(peer);
        }
    };

    async function runModerationMutation(id: string, nextItems: NewsItem[], snapshot: NewsItem[]) {
        setProcessingId(id);
        setError(null);
        setItems(nextItems);
        try {
            await new Promise<void>((resolve, reject) => {
                setTimeout(() => {
                    if (SIMULATE_API_FAILURE) {
                        reject(new Error('Simulated API failure'));
                    } else {
                        resolve();
                    }
                }, NETWORK_DELAY_MS);
            });
            // await router.patch(...)
        } catch {
            setItems(snapshot);
            setViewing((v) => {
                if (!v) {
                    return v;
                }
                const snap = snapshot.find((s) => s.id === v.id);
                return snap ?? v;
            });
            setEditing((e) => {
                if (!e) {
                    return e;
                }
                const snap = snapshot.find((s) => s.id === e.id);
                return snap ?? e;
            });
            setError('Request failed. Your change was reverted.');
        } finally {
            setProcessingId(null);
        }
    }

    const requestApprove = (item: NewsItem) => {
        setConfirm({ type: 'approve', item });
    };

    const requestReject = (item: NewsItem) => {
        setConfirm({ type: 'reject', item });
    };

    const requestRestore = (item: NewsItem) => {
        setConfirm({ type: 'restore', item });
    };

    const handleConfirmAction = () => {
        if (!confirm) {
            return;
        }
        const snapshot = itemsRef.current.map((i) => ({ ...i }));
        const { type, item } = confirm;
        const id = item.id;

        let next: NewsItem[];
        if (type === 'approve') {
            next = snapshot.map((n) => (n.id === id ? { ...n, status: 'approved' } : n));
        } else if (type === 'reject') {
            next = snapshot.map((n) => (n.id === id ? { ...n, status: 'rejected' } : n));
        } else {
            next = snapshot.map((n) => (n.id === id ? { ...n, status: 'pending' } : n));
        }
        void runModerationMutation(id, next, snapshot);
    };

    const saveEdit = (id: string, title: string, content: string) => {
        setItems((prev) => prev.map((n) => (n.id === id ? { ...n, title, content } : n)));
        setViewing((v) => (v?.id === id ? { ...v, title, content } : v));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="News Moderation" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl p-6 bg-gradient-to-b from-background to-muted/5">
                {/* Header Section */}
                <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-primary/10">
                            <Shield className="h-6 w-6 text-primary" />
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                            News Moderation
                        </h1>
                    </div>
                    <p className="text-muted-foreground text-sm ml-11">
                        Review and moderate scraped content before publication. Maintain quality standards and prevent spam.
                    </p>
                </div>

                {/* Statistics Cards */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-100">
                    <Card className="border-border/50 bg-gradient-to-br from-card to-muted/20 shadow-lg hover:shadow-xl transition-all duration-300">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Total Articles</p>
                                    <p className="text-2xl font-bold">{stats.total}</p>
                                </div>
                                <div className="p-2 rounded-lg bg-primary/10">
                                    <FileText className="h-4 w-4 text-primary" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border/50 bg-gradient-to-br from-card to-muted/20 shadow-lg hover:shadow-xl transition-all duration-300">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
                                    <p className="text-2xl font-bold text-amber-500">{stats.pending}</p>
                                </div>
                                <div className="p-2 rounded-lg bg-amber-500/10">
                                    <Clock className="h-4 w-4 text-amber-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border/50 bg-gradient-to-br from-card to-muted/20 shadow-lg hover:shadow-xl transition-all duration-300">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Approved</p>
                                    <p className="text-2xl font-bold text-green-500">{stats.approved}</p>
                                </div>
                                <div className="p-2 rounded-lg bg-green-500/10">
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border/50 bg-gradient-to-br from-card to-muted/20 shadow-lg hover:shadow-xl transition-all duration-300">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Rejected</p>
                                    <p className="text-2xl font-bold text-red-500">{stats.rejected}</p>
                                </div>
                                <div className="p-2 rounded-lg bg-red-500/10">
                                    <XCircle className="h-4 w-4 text-red-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Error Alert */}
                {error ? (
                    <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-2 duration-300">
                        <AlertCircle className="size-4" />
                        <AlertTitle>Error</AlertTitle>
                        <AlertDescription className="flex flex-wrap items-center gap-2">
                            {error}
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-7 hover:bg-destructive/10"
                                onClick={() => setError(null)}
                            >
                                Dismiss
                            </Button>
                        </AlertDescription>
                    </Alert>
                ) : null}

                {/* Filter Sections */}
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-200">
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2">
                            <Filter className="h-4 w-4 text-muted-foreground" />
                            <span className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Filter by Status</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {STATUS_FILTER_OPTIONS.map(({ value, label, icon: Icon }) => (
                                <Button
                                    key={value}
                                    type="button"
                                    size="sm"
                                    variant={statusFilter === value ? 'default' : 'outline'}
                                    onClick={() => setStatusFilter(value)}
                                    className="gap-2 transition-all duration-200 hover:scale-105"
                                >
                                    {Icon && <Icon className="h-3 w-3" />}
                                    {label}
                                    {statusFilter === value && value !== 'all' && (
                                        <span className="ml-1 px-1.5 py-0.5 text-xs bg-white/20 rounded-full">
                                            {value === 'pending' ? stats.pending : value === 'approved' ? stats.approved : stats.rejected}
                                        </span>
                                    )}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2">
                            <Shield className="h-4 w-4 text-muted-foreground" />
                            <span className="text-muted-foreground text-xs font-semibold uppercase tracking-wider">Quality Filters</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {MODERATION_FILTER_OPTIONS.map(({ value, label, icon: Icon }) => (
                                <Button
                                    key={value}
                                    type="button"
                                    size="sm"
                                    variant={moderationFilter === value ? 'default' : 'outline'}
                                    onClick={() => setModerationFilter(value)}
                                    className="gap-2 transition-all duration-200 hover:scale-105"
                                >
                                    {Icon && <Icon className="h-3 w-3" />}
                                    {label}
                                    {moderationFilter === value && value !== 'all' && (
                                        <span className="ml-1 px-1.5 py-0.5 text-xs bg-white/20 rounded-full">
                                            {value === 'spam' ? stats.spam : value === 'duplicates' ? stats.duplicates : stats.lowQuality}
                                        </span>
                                    )}
                                </Button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* News Table Card */}
                <Card className="border-border/50 shadow-xl hover:shadow-2xl transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300">
                    <CardHeader className="border-b border-border/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-xl font-semibold flex items-center gap-2">
                                    <FileText className="h-5 w-5 text-primary" />
                                    Incoming News
                                </CardTitle>
                                <CardDescription className="mt-1">
                                    Review and moderate {filtered.length} article{filtered.length !== 1 ? 's' : ''}. Use the table below to inspect, approve, reject, or edit content.
                                </CardDescription>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Zap className="h-3 w-3" />
                                <span>Real-time moderation</span>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <NewsTable
                            items={filtered}
                            analysisById={moderationById}
                            processingId={processingId}
                            onRequestApprove={requestApprove}
                            onRequestReject={requestReject}
                            onRequestRestore={requestRestore}
                            onEdit={setEditing}
                            onView={setViewing}
                            onViewDuplicate={handleViewDuplicate}
                        />
                    </CardContent>
                </Card>
            </div>

            <NewsViewModal
                item={viewing}
                analysis={viewing ? moderationById[viewing.id] ?? null : null}
                processingId={processingId}
                onClose={() => setViewing(null)}
                onRequestApprove={(item) => {
                    setViewing(null);
                    requestApprove(item);
                }}
                onRequestReject={(item) => {
                    setViewing(null);
                    requestReject(item);
                }}
                onEditFromView={(item) => {
                    setViewing(null);
                    setEditing(item);
                }}
                onRequestRestore={(item) => {
                    setViewing(null);
                    requestRestore(item);
                }}
            />

            <NewsEditModal
                item={editing}
                onClose={() => setEditing(null)}
                onSave={saveEdit}
                saving={false}
            />

            <ConfirmActionDialog
                open={confirm !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setConfirm(null);
                    }
                }}
                type={confirm?.type ?? null}
                articleTitle={confirm?.item.title ?? ''}
                onConfirm={handleConfirmAction}
            />
        </AppLayout>
    );
}
