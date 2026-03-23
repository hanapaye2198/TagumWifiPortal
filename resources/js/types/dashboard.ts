export type PaymentMethod = 'GCash' | 'Maya' | 'Coins';

export type TransactionStatus = 'success' | 'failed' | 'pending';

export interface DashboardTransaction {
    id: string;
    amount: number;
    paymentMethod: PaymentMethod;
    status: TransactionStatus;
    date: string;
}

export interface DashboardConnection {
    id: string;
    ipAddress: string;
    voucherCode: string;
    device: string;
    timeConnected: string;
}

export interface RevenuePoint {
    label: string;
    amount: number;
}
