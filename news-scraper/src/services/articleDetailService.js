import axios from 'axios';
import * as cheerio from 'cheerio';

import { cleanText } from '../utils/text.js';
import { canonicalizeUrl, resolveUrl } from '../utils/url.js';

const DETAIL_HEADERS = {
    'User-Agent':
        process.env.HTTP_USER_AGENT ||
        'Mozilla/5.0 (compatible; TagumWiFi-NewsBot/1.0; +https://example.com)',
    Accept: 'text/html,application/xhtml+xml',
    'Accept-Language': 'en-US,en;q=0.9',
};

const DEFAULT_ROOT_SELECTORS = [
    '[itemprop="articleBody"]',
    'article',
    'main article',
    '.article-body',
    '.article__body',
    '.article-content',
    '.article__content',
    '.entry-content',
    '.post-content',
    '.story-body',
    '.news-content',
    'main',
];

const DETAIL_MAX_CONTENT_LENGTH = Number(process.env.DETAIL_MAX_CONTENT_LENGTH || 5000);
const DETAIL_MIN_CONTENT_LENGTH = Number(process.env.DETAIL_MIN_CONTENT_LENGTH || 180);
const DETAIL_MAX_PARAGRAPHS = Number(process.env.DETAIL_MAX_PARAGRAPHS || 8);
const DETAIL_MIN_PARAGRAPH_LENGTH = Number(process.env.DETAIL_MIN_PARAGRAPH_LENGTH || 40);

/**
 * @param {{ title: string; content?: string; image_url?: string | null; url: string; source: string }} article
 * @param {Record<string, unknown>} source
 */
export async function enrichArticleWithDetail(article, source) {
    const detailFetchEnabled = source.fetch_detail !== false && process.env.FETCH_ARTICLE_DETAILS !== 'false';

    if (!detailFetchEnabled || !article.url) {
        return article;
    }

    try {
        const response = await axios.get(article.url, {
            headers: DETAIL_HEADERS,
            timeout: Number(process.env.DETAIL_FETCH_TIMEOUT_MS || process.env.FETCH_TIMEOUT_MS || 30000),
            maxRedirects: 5,
            responseType: 'text',
            validateStatus: (status) => status >= 200 && status < 400,
        });

        const contentType = String(response.headers['content-type'] || '').toLowerCase();
        if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
            return article;
        }

        const html = typeof response.data === 'string' ? response.data : String(response.data);
        const finalUrl = canonicalizeUrl(
            response.request?.res?.responseUrl || response.config?.url || article.url,
        );
        const detail = extractDetail(html, source, finalUrl);

        return {
            ...article,
            title: chooseBetterTitle(article.title, detail.title),
            content: chooseBetterContent(article.content || '', detail.content),
            image_url: article.image_url || detail.image_url,
            url: finalUrl || article.url,
        };
    } catch (error) {
        if (process.env.LOG_DETAIL_FETCH_ERRORS === 'true') {
            console.warn(`[detail] ${article.url}:`, error.message || error);
        }

        return article;
    }
}

function extractDetail(html, source, finalUrl) {
    const $ = cheerio.load(html);

    const title = firstNonEmpty(
        extractSingleText($, source.detail_title_selector),
        metaContent($, 'meta[property="og:title"]'),
        metaContent($, 'meta[name="twitter:title"]'),
        cleanText($('h1').first().text()),
        cleanText($('title').first().text()),
    );

    const content = firstNonEmpty(
        extractConfiguredBody($, source.detail_content_selector),
        extractBodyFromRoots($, source.detail_article_selector),
        buildBodyFromParagraphs($('p')),
        metaContent($, 'meta[property="og:description"]'),
        metaContent($, 'meta[name="description"]'),
    );

    const imageUrl = firstNonEmpty(
        extractImageUrl($, source.detail_image_selector, finalUrl),
        metaImage($, finalUrl),
    );

    return {
        title,
        content,
        image_url: imageUrl,
    };
}

function extractConfiguredBody($, selector) {
    if (typeof selector !== 'string' || selector.trim() === '') {
        return '';
    }

    return bodyFromSelection($(selector));
}

function extractBodyFromRoots($, configuredRootSelector) {
    const selectors = [
        ...(typeof configuredRootSelector === 'string' && configuredRootSelector.trim() !== ''
            ? [configuredRootSelector]
            : []),
        ...DEFAULT_ROOT_SELECTORS,
    ];

    for (const selector of selectors) {
        const root = $(selector).first();
        if (!root.length) {
            continue;
        }

        const body = bodyFromSelection(root.find('p'));
        if (body.length >= DETAIL_MIN_CONTENT_LENGTH) {
            return body;
        }

        const fallbackBody = normalizeBody(root.text());
        if (fallbackBody.length >= DETAIL_MIN_CONTENT_LENGTH) {
            return fallbackBody;
        }
    }

    return '';
}

function buildBodyFromParagraphs(paragraphs) {
    return bodyFromSelection(paragraphs);
}

function bodyFromSelection(selection) {
    const paragraphs = [];

    selection.each((index, node) => {
        const paragraph = cleanText(selection.eq(index).text());
        if (
            paragraph
            && paragraph.length >= DETAIL_MIN_PARAGRAPH_LENGTH
            && !paragraphs.includes(paragraph)
        ) {
            paragraphs.push(paragraph);
        }
    });

    return normalizeBody(paragraphs.slice(0, DETAIL_MAX_PARAGRAPHS).join('\n\n'));
}

function normalizeBody(text) {
    const body = String(text || '')
        .replace(/\r\n?/g, '\n')
        .split(/\n{2,}|\n/)
        .map((paragraph) => cleanText(paragraph))
        .filter(Boolean)
        .slice(0, DETAIL_MAX_PARAGRAPHS)
        .join('\n\n');

    if (body.length <= DETAIL_MAX_CONTENT_LENGTH) {
        return body;
    }

    return `${body.slice(0, DETAIL_MAX_CONTENT_LENGTH - 3).trim()}...`;
}

function extractImageUrl($, selector, finalUrl) {
    if (typeof selector !== 'string' || selector.trim() === '') {
        return '';
    }

    const image = $(selector).first();
    const candidate = image.attr('src')
        || image.attr('data-src')
        || image.attr('data-lazy-src')
        || '';

    return candidate ? resolveUrl(candidate, finalUrl) : '';
}

function metaImage($, finalUrl) {
    const candidate = firstNonEmpty(
        metaContent($, 'meta[property="og:image"]'),
        metaContent($, 'meta[name="twitter:image"]'),
    );

    return candidate ? resolveUrl(candidate, finalUrl) : '';
}

function extractSingleText($, selector) {
    if (typeof selector !== 'string' || selector.trim() === '') {
        return '';
    }

    return cleanText($(selector).first().text());
}

function metaContent($, selector) {
    return cleanText($(selector).attr('content') || '');
}

function chooseBetterTitle(currentTitle, detailTitle) {
    if (!detailTitle) {
        return currentTitle;
    }

    return detailTitle.length >= currentTitle.length ? detailTitle : currentTitle;
}

function chooseBetterContent(currentContent, detailContent) {
    const current = normalizeBody(currentContent);
    const detail = normalizeBody(detailContent);

    if (!detail) {
        return current;
    }

    if (!current) {
        return detail;
    }

    if (/listed on hacker news/i.test(current)) {
        return detail;
    }

    return detail.length > current.length + 120 ? detail : current;
}

function firstNonEmpty(...values) {
    return values.find((value) => typeof value === 'string' && value.trim() !== '') || '';
}
