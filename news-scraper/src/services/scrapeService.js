import axios from 'axios';
import { readFileSync } from 'fs';
import path from 'path';

import { runParser } from '../parsers/index.js';
import { detectCategory } from '../utils/category.js';
import { keywordFilter } from '../utils/keywords.js';
import { canonicalizeUrl } from '../utils/url.js';
import { importArticle } from './apiClient.js';
import { enrichArticleWithDetail } from './articleDetailService.js';
import { loadSeenUrls, rememberUrl, saveSeenUrls } from './cacheService.js';

const BROWSER_HEADERS = {
    'User-Agent':
        process.env.HTTP_USER_AGENT ||
        'Mozilla/5.0 (compatible; TagumWiFi-NewsBot/1.0; +https://example.com)',
    Accept: 'text/html,application/xhtml+xml',
    'Accept-Language': 'en-US,en;q=0.9',
};

/**
 * @returns {Array<Record<string, unknown>>}
 */
function loadSources() {
    const configFile = process.env.SOURCES_CONFIG || path.join(process.cwd(), 'config', 'sources.json');
    const raw = readFileSync(configFile, 'utf8');
    const data = JSON.parse(raw);
    return Array.isArray(data.sources) ? data.sources : [];
}

async function fetchHtml(url) {
    const { data } = await axios.get(url, {
        headers: BROWSER_HEADERS,
        timeout: Number(process.env.FETCH_TIMEOUT_MS || 30000),
        maxRedirects: 5,
    });
    return typeof data === 'string' ? data : String(data);
}

/**
 * @param {Record<string, unknown>} raw
 */
const MAX_URL_LEN = 768;

function normalizeArticle(raw) {
    const fallbackImage = process.env.FALLBACK_IMAGE_URL || null;
    let imageUrl = raw.image_url || null;
    if (!imageUrl && fallbackImage) {
        imageUrl = fallbackImage;
    }
    const url = clampUrl(canonicalizeUrl(raw.url || ''));
    return {
        title: raw.title,
        content: raw.content,
        image_url: imageUrl,
        url,
        source: raw.source,
    };
}

/**
 * @param {{ dryRun?: boolean; testMode?: boolean }} options
 */
export async function runScrapePipeline(options = {}) {
    let { dryRun = false, testMode = false } = options;
    if (process.env.DRY_RUN === 'true') {
        dryRun = true;
    }
    const apiBase = process.env.API_URL || 'http://localhost:8000';

    const sources = loadSources().filter((s) => s.enabled !== false);
    const seen = await loadSeenUrls();
    const batchUrls = new Set();

    /** @type {{ title: string; content?: string; image_url?: string | null; source: string; url: string; status: string; category?: string }[]} */
    const scraped = [];
    const skipped = { duplicateLocal: 0, keyword: 0, parser: 0 };
    let sent = 0;
    let duplicateApi = 0;
    let errors = 0;

    for (const source of sources) {
        const parserName = source.parser || 'generic';
        let html;
        try {
            html = await fetchHtml(source.base_url);
        } catch (err) {
            console.error(`[fetch] ${source.id}:`, err.message || err);
            errors += 1;
            continue;
        }

        let items = [];
        try {
            items = runParser(parserName, html, source);
        } catch (err) {
            console.error(`[parser] ${source.id}:`, err.message || err);
            skipped.parser += 1;
            continue;
        }

        for (const raw of items) {
            const normalized = normalizeArticle(raw);

            if (!normalized.url || seen.has(normalized.url) || batchUrls.has(normalized.url)) {
                skipped.duplicateLocal += 1;
                continue;
            }

            const article = await enrichArticleWithDetail(normalized, source);
            article.url = clampUrl(canonicalizeUrl(article.url || normalized.url));

            if (!article.url) {
                skipped.parser += 1;
                continue;
            }

            if (seen.has(article.url) || batchUrls.has(article.url)) {
                skipped.duplicateLocal += 1;
                continue;
            }

            article.category = detectCategory(article.url, article.title, article.content || '');

            const kw = keywordFilter(article.title, article.content || '');
            if (!kw.allowed) {
                skipped.keyword += 1;
                if (testMode || dryRun) {
                    console.log(`[skip keyword] ${article.url} - ${kw.reason}`);
                }
                continue;
            }

            batchUrls.add(article.url);

            scraped.push({
                title: article.title,
                content: article.content || '',
                image_url: article.image_url,
                source: article.source,
                url: article.url,
                status: 'pending',
                category: article.category,
            });
        }
    }

    if (dryRun || testMode) {
        console.log('[dry-run] scraped items (would send to API):', scraped.length);
        scraped.forEach((a, i) => {
            console.log(`--- #${i + 1} ---`);
            console.log(JSON.stringify(a, null, 2));
        });
        return {
            scraped: scraped.length,
            sent: 0,
            duplicateApi: 0,
            errors: 0,
            skipped,
            items: scraped,
        };
    }

    for (const payload of scraped) {
        const result = await importArticle(apiBase, payload);
        if (result.kind === 'created') {
            sent += 1;
            rememberUrl(seen, payload.url);
        } else if (result.kind === 'duplicate') {
            duplicateApi += 1;
            rememberUrl(seen, payload.url);
        } else {
            errors += 1;
            console.error(`[api] ${payload.url}:`, result.message || result);
        }
    }

    await saveSeenUrls(seen);

    return {
        scraped: scraped.length,
        sent,
        duplicateApi,
        errors,
        skipped,
        items: scraped,
    };
}

function clampUrl(url) {
    if (url.length > MAX_URL_LEN) {
        console.warn(`[warn] URL longer than ${MAX_URL_LEN} chars; truncating for DB unique index`);
        return url.slice(0, MAX_URL_LEN);
    }

    return url;
}
