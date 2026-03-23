export type NewsStatus = 'pending' | 'approved' | 'rejected';

export interface NewsItem {
    id: string;
    title: string;
    content: string;
    source: string;
    /** Original article URL (scraped); used for “Open original source” */
    url?: string;
    /** Hero/thumbnail from scrape */
    image_url?: string | null;
    /** API may send unknown values — use `getKnownStatus` before rendering actions */
    status: NewsStatus | string;
    created_at: string;
}

export type NewsFilter = 'all' | NewsStatus;

/** Heuristic moderation filters (stack with status filters). */
export type ModerationQualityFilter = 'all' | 'spam' | 'duplicates' | 'low_quality';

/**
 * Returns null if status is not a known moderation state (no actions shown).
 */
export function getKnownStatus(status: string): NewsStatus | null {
    if (status === 'pending' || status === 'approved' || status === 'rejected') {
        return status;
    }
    return null;
}
