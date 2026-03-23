import { SuspiciousTextHighlights } from '@/components/news-moderation/suspicious-text-highlights';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import {
    qualityScoreClass,
    type DuplicateLevel,
    type ModerationAnalysis,
} from '@/lib/news-moderation-detection';
import { cn } from '@/lib/utils';
import { getKnownStatus, type NewsItem, type NewsStatus } from '@/types/news-moderation';
import { AlertTriangle, CheckCircle2, ExternalLink, ImageIcon, Pencil, RotateCcw, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';

function statusBadgeVariant(status: NewsStatus): 'default' | 'secondary' | 'destructive' {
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

function isSafeExternalUrl(href: string): boolean {
    try {
        const u = new URL(href);
        return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
        return false;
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

function moderationVerdict(analysis: ModerationAnalysis): {
    label: string;
    description: string;
    Icon: typeof CheckCircle2;
    boxClass: string;
} {
    if (analysis.spam.isSpam || analysis.qualityScore < 50) {
        return {
            label: 'Reject immediately',
            description: 'Spam signals or quality score below 50%.',
            Icon: XCircle,
            boxClass:
                'border-red-500/40 bg-red-500/10 text-red-950 dark:border-red-500/50 dark:bg-red-950/40 dark:text-red-50',
        };
    }
    if (analysis.qualityScore >= 80 && analysis.duplicate.level === 'none') {
        return {
            label: 'Safe to approve',
            description: 'No duplicate flags, no spam match, and score is in the green range.',
            Icon: CheckCircle2,
            boxClass:
                'border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:border-emerald-500/50 dark:bg-emerald-950/40 dark:text-emerald-50',
        };
    }
    return {
        label: 'Needs editing',
        description: 'Possible duplicate, thin content, or missing image — review before publishing.',
        Icon: AlertTriangle,
        boxClass:
            'border-amber-500/40 bg-amber-500/10 text-amber-950 dark:border-amber-500/50 dark:bg-amber-950/40 dark:text-amber-50',
    };
}

interface NewsViewModalProps {
    item: NewsItem | null;
    /** Heuristic analysis for the open item; omit when unknown. */
    analysis?: ModerationAnalysis | null;
    onClose: () => void;
    /** Disables moderation actions while a mutation runs */
    processingId?: string | null;
    /** Pending only: opens confirmation flow (parent may close this modal first) */
    onRequestApprove?: (item: NewsItem) => void;
    onRequestReject?: (item: NewsItem) => void;
    /** Pending only: close view and open edit */
    onEditFromView?: (item: NewsItem) => void;
    /** Rejected only: send back to pending (confirmation in parent) */
    onRequestRestore?: (item: NewsItem) => void;
}

/**
 * Read-only inspection of scraped news: full title, image, content, source, URL, metadata.
 * Pending items can Approve / Reject / Edit from the footer without editing body text here.
 */
export function NewsViewModal({
    item,
    analysis = null,
    onClose,
    processingId = null,
    onRequestApprove,
    onRequestReject,
    onEditFromView,
    onRequestRestore,
}: NewsViewModalProps) {
    const known = item ? getKnownStatus(item.status) : null;
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        setImageFailed(false);
    }, [item?.id, item?.image_url]);

    const busy = item ? processingId === item.id : false;
    const articleUrl = item?.url?.trim() ?? '';
    const canOpenOriginal = articleUrl.length > 0 && isSafeExternalUrl(articleUrl);
    const imageSrc = item?.image_url?.trim() ?? '';
    const showImage = imageSrc.length > 0 && !imageFailed;
    const verdict = analysis ? moderationVerdict(analysis) : null;
    const VerdictIcon = verdict?.Icon;
    const scoreCls = analysis ? qualityScoreClass(analysis.qualityScore) : '';

    return (
        <Dialog
            open={item !== null}
            onOpenChange={(open) => {
                if (!open) {
                    onClose();
                }
            }}
        >
            {item ? (
                <DialogContent className="flex max-h-[92vh] max-w-5xl flex-col gap-0 overflow-hidden p-0 sm:max-w-5xl">
                    <DialogHeader className="border-sidebar-border/70 dark:border-sidebar-border shrink-0 space-y-3 border-b px-6 py-5 text-left">
                        <div className="flex flex-wrap items-start justify-between gap-3 pr-8">
                            <div className="min-w-0 flex-1 space-y-2">
                                <DialogDescription className="sr-only">News article details for moderation</DialogDescription>
                                <DialogTitle className="text-foreground text-left text-xl font-bold leading-tight tracking-tight sm:text-2xl">
                                    <SuspiciousTextHighlights text={item.title} />
                                </DialogTitle>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge variant="secondary" className="max-w-full truncate font-normal">
                                        {item.source}
                                    </Badge>
                                    {known ? (
                                        <Badge variant={statusBadgeVariant(known)} className="capitalize">
                                            {known}
                                        </Badge>
                                    ) : (
                                        <Badge variant="outline" className="max-w-[140px] truncate">
                                            {String(item.status)}
                                        </Badge>
                                    )}
                                    {analysis && analysis.duplicate.level !== 'none' ? (
                                        <TooltipProvider delayDuration={0}>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Badge
                                                        variant={analysis.duplicate.level === 'title_similar' ? 'outline' : 'destructive'}
                                                        className={cn(
                                                            'cursor-default text-xs',
                                                            analysis.duplicate.level === 'title_similar' &&
                                                                'border-amber-600/80 text-amber-800 dark:border-amber-500 dark:text-amber-200',
                                                            analysis.duplicate.level !== 'title_similar' &&
                                                                'bg-orange-600 hover:bg-orange-600',
                                                        )}
                                                    >
                                                        {duplicateBadgeLabel(analysis.duplicate.level)}
                                                    </Badge>
                                                </TooltipTrigger>
                                                <TooltipContent className="max-w-xs">
                                                    {duplicateTooltip(analysis.duplicate.level)}
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    ) : null}
                                    {analysis?.spam.isSpam ? (
                                        <Badge variant="destructive" className="gap-0.5 text-xs">
                                            <AlertTriangle className="size-3" aria-hidden />
                                            Spam
                                        </Badge>
                                    ) : null}
                                </div>
                                {analysis ? (
                                    <p className={cn('text-sm font-semibold tabular-nums', scoreCls)}>
                                        Quality score: {analysis.qualityScore}%
                                    </p>
                                ) : null}
                                <p className="text-muted-foreground text-xs">
                                    <span className="font-medium text-foreground/80">Date created:</span>{' '}
                                    {formatDate(item.created_at)}
                                </p>
                            </div>
                            <div className="flex shrink-0 flex-wrap gap-2">
                                {canOpenOriginal ? (
                                    <Button variant="outline" size="sm" className="gap-2" asChild>
                                        <a href={articleUrl} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="size-4" />
                                            Open original source
                                        </a>
                                    </Button>
                                ) : null}
                            </div>
                        </div>
                    </DialogHeader>

                    <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                        <div className="space-y-5">
                            {analysis && verdict && VerdictIcon ? (
                                <div
                                    className={cn(
                                        'flex gap-3 rounded-xl border px-4 py-3 text-sm',
                                        verdict.boxClass,
                                    )}
                                >
                                    <VerdictIcon className="mt-0.5 size-5 shrink-0" aria-hidden />
                                    <div>
                                        <p className="font-semibold leading-tight">{verdict.label}</p>
                                        <p className="mt-1 text-xs opacity-90">{verdict.description}</p>
                                        {analysis.spam.isSpam ? (
                                            <ul className="mt-2 list-inside list-disc text-xs opacity-95">
                                                {analysis.spam.reasons.map((r) => (
                                                    <li key={r}>{r}</li>
                                                ))}
                                            </ul>
                                        ) : null}
                                    </div>
                                </div>
                            ) : null}

                            <div className="bg-muted/30 border-sidebar-border/70 dark:border-sidebar-border overflow-hidden rounded-xl border">
                                {showImage ? (
                                    <img
                                        src={imageSrc}
                                        alt=""
                                        className="max-h-[min(52vh,420px)] w-full object-cover object-center"
                                        onError={() => setImageFailed(true)}
                                    />
                                ) : (
                                    <div className="relative flex aspect-[21/9] min-h-[120px] w-full flex-col items-center justify-center gap-2 bg-muted/50 px-4 text-center">
                                        <ImageIcon className="text-muted-foreground size-10 opacity-60" aria-hidden />
                                        <p className="text-muted-foreground text-sm">No image available</p>
                                        <p className="text-muted-foreground text-xs">
                                            Thumbnail will appear when the scraper provides an image URL.
                                        </p>
                                    </div>
                                )}
                            </div>

                            {articleUrl ? (
                                <div className="space-y-1">
                                    <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">Article URL</p>
                                    {canOpenOriginal ? (
                                        <a
                                            href={articleUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-primary break-all text-sm font-medium underline-offset-4 hover:underline"
                                        >
                                            {articleUrl}
                                        </a>
                                    ) : (
                                        <p className="text-muted-foreground text-sm break-all">{articleUrl}</p>
                                    )}
                                </div>
                            ) : null}

                            <div className="space-y-2">
                                <p className="text-muted-foreground text-xs font-medium uppercase tracking-wide">Full content</p>
                                <div className="bg-card border-sidebar-border/70 dark:border-sidebar-border max-h-[min(50vh,420px)] overflow-y-auto rounded-xl border p-4 text-sm leading-relaxed">
                                    {item.content?.trim() ? (
                                        <div className="text-foreground whitespace-pre-wrap break-words">
                                            <SuspiciousTextHighlights text={item.content} />
                                        </div>
                                    ) : (
                                        <p className="text-muted-foreground italic">No content available.</p>
                                    )}
                                </div>
                                <p className="text-muted-foreground text-xs">Scroll to read long articles in full.</p>
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="border-sidebar-border/70 dark:border-sidebar-border shrink-0 flex-col gap-2 border-t px-6 py-4 sm:flex-row sm:justify-between">
                        <div className="flex flex-wrap gap-2">
                            {known === 'pending' && onRequestApprove && onRequestReject && onEditFromView ? (
                                <>
                                    <Button
                                        type="button"
                                        size="sm"
                                        className="bg-emerald-600 text-white hover:bg-emerald-600/90 dark:bg-emerald-600"
                                        disabled={busy}
                                        onClick={() => onRequestApprove(item)}
                                    >
                                        Approve
                                    </Button>
                                    <Button type="button" size="sm" variant="destructive" disabled={busy} onClick={() => onRequestReject(item)}>
                                        Reject
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="secondary"
                                        className="bg-blue-600 text-white hover:bg-blue-600/90 dark:bg-blue-600"
                                        disabled={busy}
                                        onClick={() => onEditFromView(item)}
                                    >
                                        <Pencil className="size-4" />
                                        Edit
                                    </Button>
                                </>
                            ) : null}
                            {known === 'rejected' && onRequestRestore ? (
                                <Button
                                    type="button"
                                    size="sm"
                                    className="bg-amber-500 text-amber-950 hover:bg-amber-500/90 dark:bg-amber-500 dark:text-amber-950"
                                    disabled={busy}
                                    onClick={() => onRequestRestore(item)}
                                >
                                    <RotateCcw className="size-4" />
                                    Restore
                                </Button>
                            ) : null}
                        </div>
                        <Button type="button" variant="outline" onClick={onClose}>
                            Close
                        </Button>
                    </DialogFooter>
                </DialogContent>
            ) : null}
        </Dialog>
    );
}
