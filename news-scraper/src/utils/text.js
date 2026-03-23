/**
 * Normalize whitespace and trim.
 * @param {string} text
 * @returns {string}
 */
export function cleanText(text) {
    if (!text || typeof text !== 'string') {
        return '';
    }
    return text.replace(/\s+/g, ' ').trim();
}

/**
 * Limit excerpt length for moderation queue.
 * @param {string} text
 * @param {number} max
 * @returns {string}
 */
export function limitLength(text, max = 450) {
    const t = cleanText(text);
    if (t.length <= max) {
        return t;
    }
    return `${t.slice(0, max - 1)}…`;
}
