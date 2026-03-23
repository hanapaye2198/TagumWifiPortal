/**
 * Simple blocklist — skip obvious spam / junk (extend via env SPAM_KEYWORDS).
 * @param {string} title
 * @param {string} content
 * @param {string[]} extraBlocklist
 * @returns {{ allowed: boolean; reason?: string }}
 */
export function keywordFilter(title, content, extraBlocklist = []) {
    const combined = `${title} ${content}`.toLowerCase();
    const defaultBlock = ['viagra', 'casino', 'crypto airdrop', 'click here now'];
    const envRaw = process.env.SPAM_KEYWORDS || '';
    const fromEnv = envRaw
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
    const blocklist = [...defaultBlock, ...fromEnv, ...extraBlocklist.map((s) => s.toLowerCase())];

    for (const word of blocklist) {
        if (word && combined.includes(word)) {
            return { allowed: false, reason: `blocked keyword: ${word}` };
        }
    }
    return { allowed: true };
}
