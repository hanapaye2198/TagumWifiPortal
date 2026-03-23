import { SPAM_PHRASES } from '@/lib/news-moderation-detection';
import { type ReactNode } from 'react';

/**
 * Highlights known spam phrases in plain text (case-insensitive). Returns plain spans + <mark> for matches.
 */
export function SuspiciousTextHighlights({ text }: { text: string }) {
    if (!text) {
        return null;
    }

    const phrases = [...SPAM_PHRASES];
    const parts: ReactNode[] = [];
    let remaining = text;
    let key = 0;

    while (remaining.length > 0) {
        let earliest = -1;
        let matchedPhrase = '';

        for (const p of phrases) {
            const idx = remaining.toLowerCase().indexOf(p);
            if (idx >= 0 && (earliest < 0 || idx < earliest)) {
                earliest = idx;
                matchedPhrase = p;
            }
        }

        if (earliest < 0) {
            parts.push(<span key={key++}>{remaining}</span>);
            break;
        }

        if (earliest > 0) {
            parts.push(<span key={key++}>{remaining.slice(0, earliest)}</span>);
        }

        const slice = remaining.slice(earliest, earliest + matchedPhrase.length);
        parts.push(
            <mark key={key++} className="rounded-sm bg-amber-200/80 px-0.5 dark:bg-amber-900/60">
                {slice}
            </mark>,
        );
        remaining = remaining.slice(earliest + matchedPhrase.length);
    }

    return <>{parts}</>;
}
