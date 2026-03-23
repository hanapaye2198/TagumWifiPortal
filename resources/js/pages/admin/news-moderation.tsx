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
import { analyzeAllNewsItems } from '@/lib/news-moderation-detection';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { type ModerationQualityFilter, type NewsFilter, type NewsItem } from '@/types/news-moderation';
import { Head, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Clock,
    FileText,
    Filter,
    RefreshCw,
    Shield,
    TrendingUp,
    XCircle,
    Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard', href: '/dashboard' },
    { title: 'News Moderation', href: '/news-moderation' },
];

const STATUS_FILTER_OPTIONS: { value: NewsFilter; label: string; icon?: typeof FileText }[] = [
    { value: 'all', label: 'All', icon: FileText },
    { value: 'pending', label: 'Pending', icon: Clock },
    { value: 'approved', label: 'Approved', icon: CheckCircle2 },
    { value: 'rejected', label: 'Rejected', icon: XCircle },
];

const MODERATION_FILTER_OPTIONS: { value: ModerationQualityFilter; label: string; icon?: typeof Filter }[] = [
    { value: 'all', label: 'All', icon: Filter },
    { value: 'spam', label: 'Spam', icon: AlertCircle },
    { value: 'duplicates', label: 'Duplicates', icon: RefreshCw },
    { value: 'low_quality', label: 'Low quality', icon: TrendingUp },
];

type PageProps = SharedData & {
    items: NewsItem[];
};

export default function NewsModeration() {
    const { items, flash } = usePage<PageProps>().props;
    const [statusFilter, setStatusFilter] = useState<NewsFilter>('all');
    const [moderationFilter, setModerationFilter] = useState<ModerationQualityFilter>('all');
    const [viewing, setViewing] = useState<NewsItem | null>(null);
    const [editing, setEditing] = useState<NewsItem | null>(null);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [confirm, setConfirm] = useState<{ type: ConfirmActionType; item: NewsItem } | null>(null);

    const moderationById = useMemo(() => analyzeAllNewsItems(items), [items]);
    const flashSuccess = flash?.success;

    const filtered = useMemo(() => {
        let list = items;
        if (statusFilter !== 'all') {
            list = list.filter((item) => item.status === statusFilter);
        }
        if (moderationFilter !== 'all') {
            list = list.filter((item) => {
                const analysis = moderationById[item.id];
                if (!analysis) {
                    return false;
                }

                if (moderationFilter === 'spam') {
                    return analysis.spam.isSpam;
                }
                if (moderationFilter === 'duplicates') {
                    return analysis.duplicate.level !== 'none';
                }
                if (moderationFilter === 'low_quality') {
                    return analysis.qualityScore < 50;
                }

                return true;
            });
        }
        return list;
    }, [items, moderationById, moderationFilter, statusFilter]);

    const stats = useMemo(() => {
        const total = items.length;
        const pending = items.filter((item) => item.status === 'pending').length;
        const approved = items.filter((item) => item.status === 'approved').length;
        const rejected = items.filter((item) => item.status === 'rejected').length;
        const spam = Object.values(moderationById).filter((analysis) => analysis.spam.isSpam).length;
        const duplicates = Object.values(moderationById).filter((analysis) => analysis.duplicate.level !== 'none').length;
        const lowQuality = Object.values(moderationById).filter((analysis) => analysis.qualityScore < 50).length;

        return { total, pending, approved, rejected, spam, duplicates, lowQuality };
    }, [items, moderationById]);

    const handleViewDuplicate = (peerId: string) => {
        const peer = items.find((item) => item.id === peerId);
        if (peer) {
            setViewing(peer);
        }
    };

    const performStatusMutation = (item: NewsItem, action: ConfirmActionType) => {
        const routeName =
            action === 'approve'
                ? 'news-moderation.approve'
                : action === 'reject'
                  ? 'news-moderation.reject'
                  : 'news-moderation.restore';

        setError(null);
        setProcessingId(item.id);

        router.post(
            route(routeName, { newsItem: item.id }),
            {},
            {
                preserveScroll: true,
                onFinish: () => setProcessingId(null),
                onError: () => setError('Request failed. Check the server response and try again.'),
            },
        );
    };

    const handleConfirmAction = () => {
        if (!confirm) {
            return;
        }

        performStatusMutation(confirm.item, confirm.type);
    };

    const saveEdit = (id: string, title: string, content: string) => {
        setError(null);
        setProcessingId(id);

        router.put(
            route('news-moderation.update', { newsItem: id }),
            { title, content },
            {
                preserveScroll: true,
                onFinish: () => setProcessingId(null),
                onError: () => setError('Request failed. Check validation errors and try again.'),
            },
        );
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="News Moderation" />
            <div className="flex h-full flex-1 flex-col gap-6 rounded-xl bg-gradient-to-b from-background to-muted/5 p-6">
                <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="mb-2 flex items-center gap-3">
                        <div className="rounded-lg bg-primary/10 p-2">
                            <Shield className="h-6 w-6 text-primary" />
                        </div>
                        <h1 className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
                            News Moderation
                        </h1>
                    </div>
                    <p className="ml-11 text-sm text-muted-foreground">
                        Review and moderate scraped content before publication. Approved items are exposed by the public
                        server news feed.
                    </p>
                </div>

                {flashSuccess ? (
                    <Alert className="border-emerald-500/35 bg-emerald-500/10 text-emerald-950 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-50">
                        <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                        <AlertTitle>News updated</AlertTitle>
                        <AlertDescription>{flashSuccess}</AlertDescription>
                    </Alert>
                ) : null}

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

                <div className="grid animate-in fade-in slide-in-from-bottom-4 gap-4 duration-500 delay-100 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-border/50 bg-gradient-to-br from-card to-muted/20 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Total Articles</p>
                                    <p className="text-2xl font-bold">{stats.total}</p>
                                </div>
                                <div className="rounded-lg bg-primary/10 p-2">
                                    <FileText className="h-4 w-4 text-primary" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border/50 bg-gradient-to-br from-card to-muted/20 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Pending Review</p>
                                    <p className="text-2xl font-bold text-amber-500">{stats.pending}</p>
                                </div>
                                <div className="rounded-lg bg-amber-500/10 p-2">
                                    <Clock className="h-4 w-4 text-amber-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border/50 bg-gradient-to-br from-card to-muted/20 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Approved</p>
                                    <p className="text-2xl font-bold text-green-500">{stats.approved}</p>
                                </div>
                                <div className="rounded-lg bg-green-500/10 p-2">
                                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-border/50 bg-gradient-to-br from-card to-muted/20 shadow-lg transition-all duration-300 hover:shadow-xl">
                        <CardContent className="pt-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Rejected</p>
                                    <p className="text-2xl font-bold text-red-500">{stats.rejected}</p>
                                </div>
                                <div className="rounded-lg bg-red-500/10 p-2">
                                    <XCircle className="h-4 w-4 text-red-500" />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="animate-in fade-in slide-in-from-bottom-4 space-y-4 duration-500 delay-200">
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2">
                            <Filter className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Filter by Status
                            </span>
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
                                    {Icon ? <Icon className="h-3 w-3" /> : null}
                                    {label}
                                    {statusFilter === value && value !== 'all' ? (
                                        <span className="ml-1 rounded-full bg-white/20 px-1.5 py-0.5 text-xs">
                                            {value === 'pending'
                                                ? stats.pending
                                                : value === 'approved'
                                                  ? stats.approved
                                                  : stats.rejected}
                                        </span>
                                    ) : null}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2">
                            <Shield className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                Quality Filters
                            </span>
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
                                    {Icon ? <Icon className="h-3 w-3" /> : null}
                                    {label}
                                    {moderationFilter === value && value !== 'all' ? (
                                        <span className="ml-1 rounded-full bg-white/20 px-1.5 py-0.5 text-xs">
                                            {value === 'spam'
                                                ? stats.spam
                                                : value === 'duplicates'
                                                  ? stats.duplicates
                                                  : stats.lowQuality}
                                        </span>
                                    ) : null}
                                </Button>
                            ))}
                        </div>
                    </div>
                </div>

                <Card className="animate-in fade-in slide-in-from-bottom-4 border-border/50 shadow-xl transition-all duration-300 hover:shadow-2xl delay-300">
                    <CardHeader className="border-b border-border/50">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="flex items-center gap-2 text-xl font-semibold">
                                    <FileText className="h-5 w-5 text-primary" />
                                    Incoming News
                                </CardTitle>
                                <CardDescription className="mt-1">
                                    Review and moderate {filtered.length} article{filtered.length !== 1 ? 's' : ''}. Approved
                                    items are published to <code>/api/news</code>.
                                </CardDescription>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Zap className="h-3 w-3" />
                                <span>Server-backed moderation</span>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <NewsTable
                            items={filtered}
                            analysisById={moderationById}
                            processingId={processingId}
                            onRequestApprove={(item) => setConfirm({ type: 'approve', item })}
                            onRequestReject={(item) => setConfirm({ type: 'reject', item })}
                            onRequestRestore={(item) => setConfirm({ type: 'restore', item })}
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
                    setConfirm({ type: 'approve', item });
                }}
                onRequestReject={(item) => {
                    setViewing(null);
                    setConfirm({ type: 'reject', item });
                }}
                onEditFromView={(item) => {
                    setViewing(null);
                    setEditing(item);
                }}
                onRequestRestore={(item) => {
                    setViewing(null);
                    setConfirm({ type: 'restore', item });
                }}
            />

            <NewsEditModal
                item={editing}
                onClose={() => setEditing(null)}
                onSave={saveEdit}
                saving={processingId === editing?.id}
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
