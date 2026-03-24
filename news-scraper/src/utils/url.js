/**
 * Remove common tracking params and normalize URL shape for dedupe.
 * @param {string} rawUrl
 * @returns {string}
 */
export function canonicalizeUrl(rawUrl) {
    if (!rawUrl || typeof rawUrl !== 'string') {
        return '';
    }

    try {
        const url = new URL(rawUrl.trim());
        url.hash = '';
        url.protocol = url.protocol.toLowerCase();
        url.hostname = url.hostname.toLowerCase();

        if (
            (url.protocol === 'http:' && url.port === '80')
            || (url.protocol === 'https:' && url.port === '443')
        ) {
            url.port = '';
        }

        url.pathname = url.pathname.replace(/\/{2,}/g, '/') || '/';
        if (url.pathname !== '/') {
            url.pathname = url.pathname.replace(/\/+$/, '');
            if (!url.pathname) {
                url.pathname = '/';
            }
        }

        const params = [...url.searchParams.entries()]
            .filter(([key]) => !isTrackingParam(key))
            .sort(([leftKey, leftValue], [rightKey, rightValue]) => {
                const keyOrder = leftKey.localeCompare(rightKey);
                return keyOrder !== 0 ? keyOrder : leftValue.localeCompare(rightValue);
            });

        url.search = '';
        for (const [key, value] of params) {
            url.searchParams.append(key, value);
        }

        return url.toString();
    } catch {
        return rawUrl.trim();
    }
}

function isTrackingParam(key) {
    const normalizedKey = key.toLowerCase();

    return normalizedKey.startsWith('utm_') || [
        'fbclid',
        'gclid',
        'dclid',
        'mc_cid',
        'mc_eid',
        'igshid',
        'mkt_tok',
        'yclid',
        'rb_clickid',
        's_cid',
        'ref_src',
    ].includes(normalizedKey);
}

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
        return canonicalizeUrl(new URL(href, baseUrl).href);
    } catch {
        return '';
    }
}
