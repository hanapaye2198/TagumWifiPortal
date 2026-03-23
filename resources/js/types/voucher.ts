export type VoucherStatus = 'unused' | 'active' | 'expired';

export type VoucherFilter = 'all' | VoucherStatus;

export type DurationFilter = 'all' | VoucherDurationKey;

export type AssignmentFilter = 'all' | 'assigned' | 'unassigned';

/** Session length when the voucher is redeemed (prepaid access window). */
export type VoucherDurationKey = '1h' | '3h' | '1d';

export interface Voucher {
    id: string;
    code: string;
    duration: VoucherDurationKey;
    price: number;
    status: VoucherStatus;
    /** All vouchers created in one bulk operation share this id. */
    batch_id: string;
    /** Set when a voucher is reserved after successful payment (still unused until WiFi redeem). */
    assigned_to: string | null;
    assigned_at: string | null;
    created_at: string;
    /**
     * Unused: null until activated (inventory pool).
     * Active: session end.
     * Expired: ended.
     */
    expires_at: string | null;
}

export const VOUCHER_DURATION_OPTIONS: { value: VoucherDurationKey; label: string }[] = [
    { value: '1h', label: '1hr' },
    { value: '3h', label: '3hrs' },
    { value: '1d', label: '1 day' },
];

export function labelForDuration(key: VoucherDurationKey): string {
    return VOUCHER_DURATION_OPTIONS.find((o) => o.value === key)?.label ?? key;
}

export function sessionMsForDuration(key: VoucherDurationKey): number {
    switch (key) {
        case '1h':
            return 60 * 60 * 1000;
        case '3h':
            return 3 * 60 * 60 * 1000;
        case '1d':
            return 24 * 60 * 60 * 1000;
    }
}

export function formatExpiryAt(iso: string | null): string {
    if (iso === null) {
        return '—';
    }
    try {
        return new Date(iso).toLocaleString('en-PH', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    } catch {
        return '—';
    }
}

export const FILTER_OPTIONS: { value: VoucherFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'unused', label: 'Unused' },
    { value: 'active', label: 'Active' },
    { value: 'expired', label: 'Expired' },
];

export const DURATION_FILTER_OPTIONS: { value: DurationFilter; label: string }[] = [
    { value: 'all', label: 'All durations' },
    { value: '1h', label: '1hr' },
    { value: '3h', label: '3hrs' },
    { value: '1d', label: '1 day' },
];

export const ASSIGNMENT_FILTER_OPTIONS: { value: AssignmentFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'assigned', label: 'Assigned' },
    { value: 'unassigned', label: 'Unassigned' },
];

export interface VoucherBatchSummary {
    batch_id: string;
    created_at: string;
    duration: VoucherDurationKey;
    price: number;
    total: number;
    unused: number;
    active: number;
    expired: number;
}

export function summarizeBatches(vouchers: Voucher[]): VoucherBatchSummary[] {
    const byBatch = new Map<string, Voucher[]>();
    for (const v of vouchers) {
        const list = byBatch.get(v.batch_id) ?? [];
        list.push(v);
        byBatch.set(v.batch_id, list);
    }

    const rows: VoucherBatchSummary[] = [];
    for (const [batch_id, list] of byBatch) {
        const first = list.reduce((a, b) => (a.created_at < b.created_at ? a : b));
        const duration = first.duration;
        const price = first.price;
        let unused = 0;
        let active = 0;
        let expired = 0;
        for (const v of list) {
            if (v.status === 'unused') {
                unused++;
            } else if (v.status === 'active') {
                active++;
            } else {
                expired++;
            }
        }
        rows.push({
            batch_id,
            created_at: first.created_at,
            duration,
            price,
            total: list.length,
            unused,
            active,
            expired,
        });
    }

    return rows.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export function shortBatchId(batchId: string): string {
    return batchId.length > 12 ? `${batchId.slice(0, 8)}…` : batchId;
}
