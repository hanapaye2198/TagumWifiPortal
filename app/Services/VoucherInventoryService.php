<?php

namespace App\Services;

use App\Models\Transaction;
use App\Models\Voucher;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class VoucherInventoryService
{
    /**
     * Reserve one unused voucher for a paid transaction (payment-first flow).
     * Callable when transaction is pending (first webhook) or paid_pending_inventory (retry).
     */
    public function assignAfterPayment(Transaction $transaction): ?Voucher
    {
        if ($transaction->voucher_id !== null) {
            return $transaction->voucher;
        }

        if (! in_array($transaction->status, [Transaction::STATUS_PENDING, Transaction::STATUS_PAID_PENDING_INVENTORY], true)) {
            return null;
        }

        return DB::transaction(function () use ($transaction) {
            $transaction->refresh();

            if ($transaction->voucher_id !== null) {
                return $transaction->voucher;
            }

            /** @var Voucher|null $voucher */
            $voucher = Voucher::query()
                ->where('status', 'unused')
                ->where('duration', $transaction->duration)
                ->whereNull('assigned_to')
                ->lockForUpdate()
                ->first();

            if ($voucher === null) {
                $transaction->update([
                    'status' => Transaction::STATUS_PAID_PENDING_INVENTORY,
                    'voucher_id' => null,
                ]);

                Log::warning('voucher.inventory_shortage', [
                    'transaction_id' => $transaction->id,
                    'gateway_reference' => $transaction->gateway_reference,
                    'duration' => $transaction->duration,
                    'user_identifier' => $transaction->user_identifier,
                ]);

                return null;
            }

            $voucher->update([
                'assigned_to' => $transaction->user_identifier,
                'assigned_at' => now(),
            ]);

            $transaction->update([
                'status' => Transaction::STATUS_PAID,
                'voucher_id' => $voucher->id,
            ]);

            return $voucher->fresh();
        });
    }
}
