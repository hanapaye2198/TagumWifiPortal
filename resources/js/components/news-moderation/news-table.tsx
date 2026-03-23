import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
    qualityScoreClass,
    type DuplicateLevel,
    type ModerationAnalysis,
} from '@/lib/news-moderation-detection';
import { cn } from '@/lib/utils';
import { getKnownStatus, type NewsItem, type NewsStatus } from '@/types/news-moderation';
import { AlertTriangle, Check, Eye, GitCompare, Pencil, RotateCcw, X } from 'lucide-react';

function statusBadgeVariant(status: NewsStatus): 'default' | 'secondary' | 'destructive' | 'outline' {
    switch (status) {
        case 'approved':
            return 'default';
        case 'rejected':
            return 'destructive';
        default:
            return 'secondary';
    }
}

function formatDate(iso: string): string {
    try {
        return new Date(iso).toLocaleString();
    } catch {
        return iso;
    }
}

function duplicateTooltip(level: DuplicateLevel): string {
    switch (level) {
        case 'url':
            return 'Matches another article by URL';
        case 'title_exact':
            return 'Same normalized title as another article';
        case 'title_similar':
            return 'Similar to another article';
        default:
            return '';
    }
}

function duplicateBadgeLabel(level: Exclude<DuplicateLevel, 'none'>): string {
    if (level === 'title_similar') {
        return 'Possible duplicate';
    }
    return 'Duplicate';
}

function FlagsAndQualityCell({
    analysis,
    onViewDuplicate,
}: {
    analysis: ModerationAnalysis | undefined;
    onViewDuplicate?: (peerId: string) => void;
}) {
    if (!analysis) {
        return <span className="text-muted-foreground text-xs">—</span>;
    }

    const { duplicate, spam, qualityScore } = analysis;
    const dupLevel = duplicate.level;
    const scoreCls = qualityScoreClass(qualityScore);

    return (
        <TooltipProvider delayDuration={200}>
            <div className="flex max-w-[220px] flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-1">
                    {dupLevel !== 'none' ? (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Badge
                                    variant={dupLevel === 'title_similar' ? 'outline' : 'destructive'}
                                    className={cn(
                                        'cursor-default text-xs',
                                        dupLevel === 'title_similar' &&
                                            'border-amber-600/80 text-amber-800 dark:border-amber-500 dark:text-amber-200',
                                        dupLevel !== 'title_similar' && dupLevel !== 'none' && 'bg-orange-600 hover:bg-orange-600',
                                    )}
                                >
                                    {duplicateBadgeLabel(dupLevel)}
                                </Badge>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="max-w-xs">
                                <p>{duplicateTooltip(dupLevel)}</p>
                            </TooltipContent>
                        </Tooltip>
                    ) : null}

                    {spam.isSpam ? (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Badge variant="destructive" className="cursor-default gap-0.5 text-xs">
                                    <AlertTriangle className="size-3 shrink-0" aria-hidden />
                                    Spam
                                </Badge>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="max-w-xs">
                                <ul className="list-inside list-disc text-left text-xs">
                                    {spam.reasons.map((r) => (
                                        <li key={r}>{r}</li>
                                    ))}
                                </ul>
                            </TooltipContent>
                        </Tooltip>
                    ) : null}
                </div>

                <p className={cn('text-xs font-semibold tabular-nums', scoreCls)}>Quality: {qualityScore}%</p>

                {duplicate.peerId && onViewDuplicate ? (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-fit gap-1 px-2 text-xs text-muted-foreground hover:text-foreground"
                        onClick={() => onViewDuplicate(duplicate.peerId!)}
                    >
                        <GitCompare className="size-3.5" />
                        View duplicate
                    </Button>
                ) : null}
            </div>
        </TooltipProvider>
    );
}

interface NewsTableProps {
    items: NewsItem[];
    analysisById: Record<string, ModerationAnalysis>;
    processingId: string | null;
    onRequestApprove: (item: NewsItem) => void;
    onRequestReject: (item: NewsItem) => void;
    onRequestRestore: (item: NewsItem) => void;
    onEdit: (item: NewsItem) => void;
    onView: (item: NewsItem) => void;
    onViewDuplicate?: (peerId: string) => void;
}

export function NewsTable({
    items,
    analysisById,
    processingId,
    onRequestApprove,
    onRequestReject,
    onRequestRestore,
    onEdit,
    onView,
    onViewDuplicate,
}: NewsTableProps) {
    return (
        <div className="border-sidebar-border/70 dark:border-sidebar-border overflow-hidden rounded-lg border">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[960px] text-sm">
                    <thead className="bg-muted/50">
                        <tr className="border-sidebar-border/70 dark:border-sidebar-border border-b text-left">
                            <th className="text-foreground px-4 py-3 font-medium">Title</th>
                            <th className="text-foreground px-4 py-3 font-medium">Source</th>
                            <th className="text-foreground min-w-[200px] px-4 py-3 font-medium">Flags / Quality</th>
                            <th className="text-foreground px-4 py-3 font-medium">Status</th>
                            <th className="text-foreground px-4 py-3 font-medium">Date</th>
                            <th className="text-foreground min-w-[280px] px-4 py-3 text-right font-medium">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="text-muted-foreground px-4 py-10 text-center">
                                    No news items match this filter.
                                </td>
                            </tr>
                        ) : (
                            items.map((row) => (
                                <NewsRow
                                    key={row.id}
                                    row={row}
                                    analysis={analysisById[row.id]}
                                    busy={processingId === row.id}
                                    onRequestApprove={onRequestApprove}
                                    onRequestReject={onRequestReject}
                                    onRequestRestore={onRequestRestore}
                                    onEdit={onEdit}
                                    onView={onView}
                                    onViewDuplicate={onViewDuplicate}
                                />
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

interface NewsRowProps {
    row: NewsItem;
    analysis: ModerationAnalysis | undefined;
    busy: boolean;
    onRequestApprove: (item: NewsItem) => void;
    onRequestReject: (item: NewsItem) => void;
    onRequestRestore: (item: NewsItem) => void;
    onEdit: (item: NewsItem) => void;
    onView: (item: NewsItem) => void;
    onViewDuplicate?: (peerId: string) => void;
}

function NewsRow({
    row,
    analysis,
    busy,
    onRequestApprove,
    onRequestReject,
    onRequestRestore,
    onEdit,
    onView,
    onViewDuplicate,
}: NewsRowProps) {
    const status = getKnownStatus(row.status);
    const dup = analysis?.duplicate.level;
    const titleHighlight =
        dup === 'title_exact' || dup === 'title_similar' || dup === 'url'
            ? 'bg-amber-500/10 ring-1 ring-amber-500/20'
            : '';

    return (
        <tr className="border-sidebar-border/70 dark:border-sidebar-border border-b last:border-0">
            <td className={cn('text-foreground max-w-[220px] truncate px-4 py-3 font-medium', titleHighlight)}>
                {row.title}
            </td>
            <td className="text-muted-foreground max-w-[140px] truncate px-4 py-3">{row.source}</td>
            <td className="px-4 py-3 align-top">
                <FlagsAndQualityCell analysis={analysis} onViewDuplicate={onViewDuplicate} />
            </td>
            <td className="px-4 py-3">
                {status ? (
                    <Badge variant={statusBadgeVariant(status)} className="capitalize">
                        {status}
                    </Badge>
                ) : (
                    <Badge variant="outline" className="max-w-[120px] truncate" title={String(row.status)}>
                        {String(row.status)}
                    </Badge>
                )}
            </td>
            <td className="text-muted-foreground whitespace-nowrap px-4 py-3">{formatDate(row.created_at)}</td>
            <td className="px-4 py-3 text-right">
                {busy ? (
                    <span className="text-muted-foreground text-xs">Processing…</span>
                ) : status === null ? (
                    <span className="text-muted-foreground text-xs">—</span>
                ) : (
                    <RowActions
                        status={status}
                        row={row}
                        onRequestApprove={onRequestApprove}
                        onRequestReject={onRequestReject}
                        onRequestRestore={onRequestRestore}
                        onEdit={onEdit}
                        onView={onView}
                    />
                )}
            </td>
        </tr>
    );
}

function RowActions({
    status,
    row,
    onRequestApprove,
    onRequestReject,
    onRequestRestore,
    onEdit,
    onView,
}: {
    status: NewsStatus;
    row: NewsItem;
    onRequestApprove: (item: NewsItem) => void;
    onRequestReject: (item: NewsItem) => void;
    onRequestRestore: (item: NewsItem) => void;
    onEdit: (item: NewsItem) => void;
    onView: (item: NewsItem) => void;
}) {
    const btn =
        'h-8 gap-1.5 px-2.5 text-xs sm:px-3 [&_svg]:size-3.5 sm:[&_svg]:size-4 inline-flex items-center justify-center';

    if (status === 'pending') {
        return (
            <div className="flex flex-wrap items-center justify-end gap-1.5">
                <Button type="button" size="sm" variant="outline" className={btn} onClick={() => onView(row)}>
                    <Eye />
                    View
                </Button>
                <Button
                    type="button"
                    size="sm"
                    className={`${btn} bg-emerald-600 text-white hover:bg-emerald-600/90 dark:bg-emerald-600 dark:hover:bg-emerald-600/90`}
                    onClick={() => onRequestApprove(row)}
                >
                    <Check />
                    Approve
                </Button>
                <Button type="button" size="sm" variant="destructive" className={btn} onClick={() => onRequestReject(row)}>
                    <X />
                    Reject
                </Button>
                <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className={`${btn} bg-blue-600 text-white hover:bg-blue-600/90 dark:bg-blue-600 dark:hover:bg-blue-600/90`}
                    onClick={() => onEdit(row)}
                >
                    <Pencil />
                    Edit
                </Button>
            </div>
        );
    }

    if (status === 'approved') {
        return (
            <div className="flex justify-end">
                <Button type="button" size="sm" variant="outline" className={btn} onClick={() => onView(row)}>
                    <Eye />
                    View
                </Button>
            </div>
        );
    }

    if (status === 'rejected') {
        return (
            <div className="flex flex-wrap items-center justify-end gap-1.5">
                <Button
                    type="button"
                    size="sm"
                    className={`${btn} bg-amber-500 text-amber-950 hover:bg-amber-500/90 dark:bg-amber-500 dark:text-amber-950`}
                    onClick={() => onRequestRestore(row)}
                >
                    <RotateCcw />
                    Restore
                </Button>
                <Button type="button" size="sm" variant="outline" className={btn} onClick={() => onView(row)}>
                    <Eye />
                    View
                </Button>
            </div>
        );
    }

    return null;
}
