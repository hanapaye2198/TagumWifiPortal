import * as cheerio from 'cheerio';

import { cleanText, limitLength } from '../utils/text.js';
import { canonicalizeUrl, resolveUrl } from '../utils/url.js';

/**
 * Stable parser for news.ycombinator.com front page.
 * @param {string} html
 * @param {Record<string, unknown>} source
 */
export function parseHackerNews(html, source) {
    const $ = cheerio.load(html);
    const maxArticles = source.max_articles ?? 8;
    const articles = [];

    $('.athing').each((_, row) => {
        if (articles.length >= maxArticles) {
            return false;
        }
        const titleA = $(row).find('.titleline > a').first();
        const title = cleanText(titleA.text());
        const href = titleA.attr('href');
        if (!title || !href) {
            return;
        }
        const url = href.startsWith('http')
            ? canonicalizeUrl(href)
            : resolveUrl(href, 'https://news.ycombinator.com/');
        const site = cleanText($(row).find('.sitestr').first().text()) || 'news.ycombinator.com';
        const content = limitLength(
            cleanText(`Listed on Hacker News (outbound: ${site}). Open URL for full article.`),
        );

        articles.push({
            title,
            content,
            image_url: null,
            url,
            source: `${source.name} / ${site}`,
        });
    });

    return articles;
}
