import { parseGeneric } from './generic.js';
import { parseHackerNews } from './hackerNews.js';

const parsers = {
    generic: parseGeneric,
    hackerNews: parseHackerNews,
};

/**
 * @param {string} parserName
 * @param {string} html
 * @param {Record<string, unknown>} source
 */
export function runParser(parserName, html, source) {
    const fn = parsers[parserName];
    if (!fn) {
        throw new Error(`Unknown parser: ${parserName}`);
    }
    return fn(html, source);
}
