import * as cheerio from 'cheerio';

import { cleanText, limitLength } from '../utils/text.js';
import { resolveUrl } from '../utils/url.js';

/**
 * Config-driven listing scrape (selectors relative to each article root).
 * @param {string} html
 * @param {Record<string, unknown>} source
 * @returns {Array<{ title: string; content: string; image_url: string | null; url: string; source: string }>}
 */
export function parseGeneric(html, source) {
    const $ = cheerio.load(html);
    const baseUrl = source.base_url;
    const maxArticles = source.max_articles ?? 10;
    const articles = [];

    const articleSel = source.article_selector;
    const titleSel = source.title_selector;
    const linkSel = source.link_selector;
    const contentSel = source.content_selector;
    const imageSel = source.image_selector;

    if (!articleSel || !titleSel || !linkSel) {
        throw new Error('generic parser: missing article_selector, title_selector, or link_selector');
    }

    $(articleSel).each((_, el) => {
        if (articles.length >= maxArticles) {
            return false;
        }
        const $el = $(el);
        const title = cleanText($el.find(titleSel).first().text());
        const linkEl = $el.find(linkSel).first();
        const href = linkEl.attr('href') || '';
        const contentRaw = contentSel ? $el.find(contentSel).first().text() : '';
        let imageUrl = null;
        if (imageSel) {
            const img = $el.find(imageSel).first();
            imageUrl =
                img.attr('src') ||
                img.attr('data-src') ||
                img.attr('data-lazy-src') ||
                null;
            if (imageUrl) {
                imageUrl = resolveUrl(imageUrl, baseUrl) || imageUrl;
            }
        }

        const url = resolveUrl(href, baseUrl);
        if (!title || title.length < 3 || !url) {
            return;
        }

        articles.push({
            title,
            content: limitLength(cleanText(contentRaw || title)),
            image_url: imageUrl,
            url,
            source: source.name,
        });
    });

    return articles;
}
