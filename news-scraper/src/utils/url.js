/**
 * @param {string} href
 * @param {string} baseUrl
 * @returns {string}
 */
export function resolveUrl(href, baseUrl) {
    if (!href) {
        return '';
    }
    try {
        return new URL(href, baseUrl).href;
    } catch {
        return '';
    }
}
