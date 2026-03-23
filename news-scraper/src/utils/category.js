/**
 * Lightweight category hint for WiFi portal (bonus).
 * @param {string} url
 * @param {string} title
 * @param {string} content
 * @returns {'local' | 'national' | 'global' | 'tech' | 'general'}
 */
export function detectCategory(url, title, content) {
    const blob = `${url} ${title} ${content}`.toLowerCase();
    const localHints = ['tagum', 'davao', 'mindanao', 'cebu', 'barangay', 'city hall'];
    const nationalHints = ['manila', 'philippines', 'senate', 'congress', 'lto'];
    const techHints = ['github', 'software', 'ai ', ' kubernetes', 'linux', 'database'];

    if (localHints.some((h) => blob.includes(h))) {
        return 'local';
    }
    if (nationalHints.some((h) => blob.includes(h))) {
        return 'national';
    }
    if (techHints.some((h) => blob.includes(h))) {
        return 'tech';
    }
    if (blob.includes('http') && !blob.includes('.ph')) {
        return 'global';
    }
    return 'general';
}
