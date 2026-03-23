import { type NewsItem } from '@/types/news-moderation';

/** Spam phrases checked in title + content (case-insensitive). */
export const SPAM_PHRASES = ['click here', 'buy now', 'free money'] as const;

const LINK_SHORTENERS = /(bit\.ly|tinyurl|goo\.gl|t\.co|ow\.ly|is\.gd|buff\.ly)(\/|$)/i;

export type DuplicateLevel = 'none' | 'url' | 'title_exact' | 'title_similar';

export interface SpamDetectionResult {
    isSpam: boolean;
    reasons: string[];
}

export interface DuplicateDetectionResult {
    level: DuplicateLevel;
    /** Another item id to jump to (first match). */
    peerId: string | undefined;
}

export interface ModerationAnalysis {
    duplicate: DuplicateDetectionResult;
    spam: SpamDetectionResult;
    contentTooShort: boolean;
    hasImage: boolean;
    qualityScore: number;
}

function normalizeTitle(raw: string): string {
    return raw
        .toLowerCase()
        .replace(/[\p{P}\p{S}]+/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function normalizeUrl(raw: string | undefined): string | null {
    if (!raw?.trim()) {
        return null;
    }
    try {
        const u = new URL(raw.trim());
        u.hash = '';
        return u.href.toLowerCase();
    } catch {
        return raw.trim().toLowerCase();
    }
}

/** Word-set Jaccard similarity in [0, 1]. */
function titleWordSimilarity(a: string, b: string): number {
    const wa = new Set(
        normalizeTitle(a)
            .split(' ')
            .filter((w) => w.length > 1),
    );
    const wb = new Set(
        normalizeTitle(b)
            .split(' ')
            .filter((w) => w.length > 1),
    );
    if (wa.size === 0 || wb.size === 0) {
        return 0;
    }
    let inter = 0;
    for (const w of wa) {
        if (wb.has(w)) {
            inter += 1;
        }
    }
    const union = wa.size + wb.size - inter;
    return union === 0 ? 0 : inter / union;
}

/** Simple substring overlap (normalized). */
function titlesClearlyRelated(a: string, b: string): boolean {
    const na = normalizeTitle(a);
    const nb = normalizeTitle(b);
    if (na.length < 4 || nb.length < 4) {
        return false;
    }
    if (na === nb) {
        return true;
    }
    if (na.length >= nb.length && na.includes(nb)) {
        return true;
    }
    if (nb.length >= na.length && nb.includes(na)) {
        return true;
    }
    return titleWordSimilarity(a, b) >= 0.55;
}

const SIMILAR_TITLE_THRESHOLD = 0.55;

function countWordRepeats(text: string): { maxRatio: number; totalWords: number } {
    const words = text
        .toLowerCase()
        .split(/\s+/)
        .map((w) => w.replace(/[^\p{L}\p{N}]+/gu, ''))
        .filter((w) => w.length > 3);
    if (words.length === 0) {
        return { maxRatio: 0, totalWords: 0 };
    }
    const freq = new Map<string, number>();
    for (const w of words) {
        freq.set(w, (freq.get(w) ?? 0) + 1);
    }
    let max = 0;
    for (const c of freq.values()) {
        if (c > max) {
            max = c;
        }
    }
    return { maxRatio: max / words.length, totalWords: words.length };
}

function extractUrls(text: string): string[] {
    const re = /\bhttps?:\/\/[^\s<>"')]+|www\.[^\s<>"')]+/gi;
    return text.match(re) ?? [];
}

function hasSuspiciousLinks(title: string, content: string): boolean {
    const blob = `${title}\n${content}`;
    const lower = blob.toLowerCase();
    if (/javascript:/i.test(blob) || /data:\s*text\/html/i.test(blob)) {
        return true;
    }
    const urls = extractUrls(blob);
    for (const u of urls) {
        if (LINK_SHORTENERS.test(u)) {
            return true;
        }
    }
    const short = blob.trim().length < 200 && urls.length >= 4;
    if (short) {
        return true;
    }
    // Many repeated "http" noise
    const httpCount = (lower.match(/https?:\/\//g) ?? []).length;
    if (blob.length < 300 && httpCount >= 6) {
        return true;
    }
    return false;
}

function textHasSpamPhrase(text: string): boolean {
    const t = text.toLowerCase();
    return SPAM_PHRASES.some((p) => t.includes(p));
}

/**
 * Rule-based spam detection (no AI).
 */
export function detectSpam(item: NewsItem): SpamDetectionResult {
    const reasons: string[] = [];
    const title = item.title ?? '';
    const content = item.content ?? '';
    const combined = `${title}\n${content}`;

    if (textHasSpamPhrase(title) || textHasSpamPhrase(content)) {
        reasons.push('Contains common spam phrases');
    }

    if (content.trim().length < 50) {
        reasons.push('Content shorter than 50 characters');
    }

    const { maxRatio, totalWords } = countWordRepeats(content);
    if (totalWords >= 5 && maxRatio > 0.35) {
        reasons.push('Unusually high word repetition');
    }

    if (hasSuspiciousLinks(title, content)) {
        reasons.push('Suspicious or excessive links');
    }

    return {
        isSpam: reasons.length > 0,
        reasons,
    };
}

/**
 * Duplicate detection: same URL → definite; similar / matching normalized title → possible.
 */
export function detectDuplicate(item: NewsItem, allItems: NewsItem[]): DuplicateDetectionResult {
    const selfUrl = normalizeUrl(item.url);
    const selfNormTitle = normalizeTitle(item.title);

    // 1) URL collision with another id
    if (selfUrl) {
        for (const other of allItems) {
            if (other.id === item.id) {
                continue;
            }
            const ou = normalizeUrl(other.url);
            if (ou && ou === selfUrl) {
                return { level: 'url', peerId: other.id };
            }
        }
    }

    // 2) Exact normalized title (different item)
    for (const other of allItems) {
        if (other.id === item.id) {
            continue;
        }
        if (normalizeTitle(other.title) === selfNormTitle && selfNormTitle.length >= 4) {
            return { level: 'title_exact', peerId: other.id };
        }
    }

    // 3) Similar title (not caught above)
    for (const other of allItems) {
        if (other.id === item.id) {
            continue;
        }
        if (titleWordSimilarity(item.title, other.title) >= SIMILAR_TITLE_THRESHOLD || titlesClearlyRelated(item.title, other.title)) {
            // Avoid flagging wildly different lengths unless substring match already handled
            if (normalizeTitle(item.title) !== normalizeTitle(other.title)) {
                return { level: 'title_similar', peerId: other.id };
            }
        }
    }

    return { level: 'none', peerId: undefined };
}

function duplicateIsDefinite(level: DuplicateLevel): boolean {
    return level === 'url' || level === 'title_exact';
}

function duplicateIsAny(level: DuplicateLevel): boolean {
    return level !== 'none';
}

/**
 * Quality score 0–100 per heuristic deductions.
 */
export function calculateScore(input: {
    duplicateLevel: DuplicateLevel;
    isSpam: boolean;
    contentTooShort: boolean;
    hasImage: boolean;
}): number {
    let score = 100;

    if (duplicateIsDefinite(input.duplicateLevel)) {
        score -= 40;
    } else if (input.duplicateLevel === 'title_similar') {
        score -= 20;
    }

    if (input.isSpam) {
        score -= 30;
    }

    if (input.contentTooShort) {
        score -= 20;
    }

    if (!input.hasImage) {
        score -= 10;
    }

    return Math.max(0, Math.min(100, score));
}

export function analyzeItem(item: NewsItem, allItems: NewsItem[]): ModerationAnalysis {
    const content = item.content ?? '';
    const contentTooShort = content.trim().length < 50;
    const hasImage = Boolean(item.image_url?.trim());
    const duplicate = detectDuplicate(item, allItems);
    const spam = detectSpam(item);

    const qualityScore = calculateScore({
        duplicateLevel: duplicate.level,
        isSpam: spam.isSpam,
        contentTooShort,
        hasImage,
    });

    return {
        duplicate,
        spam,
        contentTooShort,
        hasImage,
        qualityScore,
    };
}

/** Build analysis map for all items (single pass per item; O(n²) title pairs — fine for admin lists). */
export function analyzeAllNewsItems(items: NewsItem[]): Record<string, ModerationAnalysis> {
    const out: Record<string, ModerationAnalysis> = {};
    for (const item of items) {
        out[item.id] = analyzeItem(item, items);
    }
    return out;
}

export function qualityScoreTone(score: number): 'good' | 'mid' | 'bad' {
    if (score >= 80) {
        return 'good';
    }
    if (score >= 50) {
        return 'mid';
    }
    return 'bad';
}

export function qualityScoreClass(score: number): string {
    const t = qualityScoreTone(score);
    if (t === 'good') {
        return 'text-emerald-600 dark:text-emerald-400';
    }
    if (t === 'mid') {
        return 'text-amber-600 dark:text-amber-400';
    }
    return 'text-red-600 dark:text-red-400';
}
