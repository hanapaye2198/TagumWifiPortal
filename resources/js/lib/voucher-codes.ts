const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Random WIFI-XXXXXX segment (6 chars, avoids ambiguous 0/O, 1/I).
 */
export function randomVoucherSuffix(length = 6): string {
    let suffix = '';
    for (let i = 0; i < length; i++) {
        suffix += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return suffix;
}

/**
 * Single candidate code — not guaranteed unique.
 */
export function formatVoucherCode(suffix: string): string {
    return `WIFI-${suffix}`;
}

/**
 * Generate a code not present in `existing` (mutates the set as codes are issued).
 */
export function generateUniqueVoucherCode(existing: Set<string>): string {
    for (let attempt = 0; attempt < 80; attempt++) {
        const code = formatVoucherCode(randomVoucherSuffix());
        if (!existing.has(code)) {
            existing.add(code);
            return code;
        }
    }
    const fallback = formatVoucherCode(`${Date.now().toString(36)}`.slice(-6).toUpperCase());
    existing.add(fallback);
    return fallback;
}

/**
 * Bulk-issue unique codes for inventory (single-use prepaid pool).
 */
export function generateUniqueCodes(quantity: number, existingCodes: ReadonlySet<string>): string[] {
    const pool = new Set(existingCodes);
    const out: string[] = [];
    for (let i = 0; i < quantity; i++) {
        out.push(generateUniqueVoucherCode(pool));
    }
    return out;
}
