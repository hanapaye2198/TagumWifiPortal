export type TransactionStatus = 'pending' | 'paid' | 'failed' | 'paid_pending_inventory';

export type PaymentMethod = 'gcash' | 'maya' | 'coins';

export interface AdminTransaction {
    id: string;
    user_identifier: string;
    amount: number;
    duration: string;
    payment_method: PaymentMethod;
    gateway_reference: string;
    status: TransactionStatus;
    voucher_id: string | null;
    voucher_code: string | null;
    created_at: string;
    updated_at: string;
}
