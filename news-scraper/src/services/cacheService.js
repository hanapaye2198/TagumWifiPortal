import fs from 'fs/promises';
import path from 'path';

const DEFAULT_FILE = path.join(process.cwd(), 'data', 'seen-urls.json');

function cachePath() {
    return process.env.CACHE_FILE || DEFAULT_FILE;
}

/**
 * @returns {Promise<Set<string>>}
 */
export async function loadSeenUrls() {
    try {
        const raw = await fs.readFile(cachePath(), 'utf8');
        const arr = JSON.parse(raw);
        return new Set(Array.isArray(arr) ? arr : []);
    } catch {
        return new Set();
    }
}

/**
 * @param {Set<string>} set
 */
export async function saveSeenUrls(set) {
    const file = cachePath();
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file, JSON.stringify([...set].sort(), null, 2), 'utf8');
}

/**
 * @param {Set<string>} set
 * @param {string} url
 */
export function rememberUrl(set, url) {
    set.add(url);
}
