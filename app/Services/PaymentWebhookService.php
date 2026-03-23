<?php

namespace App\Services;

use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PaymentWebhookService
{
    public function __construct(
        private VoucherInventoryService $inventory
    ) {}

    public function validateSignature(Request $request): bool
    {
        $secret = config('gateway.webhook_secret');
        if ($secret === '' || $secret === null) {
            return true;
        }

        $header = config('gateway.signing_header', 'X-Gateway-Signature');
        $provided = $request->header($header);
        if (! is_string($provided) || $provided === '') {
            return false;
        }

        $payload = $request->getContent();
        $expected = hash_hmac('sha256', $payload, $secret);

        return hash_equals($expected, $provided);
    }

    /**
     * @param  array{reference: string, status: string}  $data
     */
    public function handle(array $data): array
    {
        $reference = $data['reference'] ?? null;
        if (! is_string($reference) || $reference === '') {
            return ['ok' => false, 'message' => 'missing_reference', 'http' => 422];
        }

        $transaction = Transaction::query()->where('gateway_reference', $reference)->first();
        if ($transaction === null) {
            Log::warning('payment.webhook.unknown_reference', ['reference' => $reference]);

            return ['ok' => false, 'message' => 'transaction_not_found', 'http' => 404];
        }

        if ($transaction->status === Transaction::STATUS_PAID && $transaction->voucher_id !== null) {
            return ['ok' => true, 'message' => 'already_processed', 'http' => 200];
        }

        $status = strtolower((string) ($data['status'] ?? ''));

        if (in_array($transaction->status, [Transaction::STATUS_FAILED], true) && in_array($status, ['success', 'paid', 'completed'], true)) {
            return ['ok' => false, 'message' => 'transaction_already_failed', 'http' => 409];
        }

        if ($status === 'failed' || $status === 'failure' || $status === 'cancelled') {
            if ($transaction->status !== Transaction::STATUS_PENDING) {
                return ['ok' => true, 'message' => 'no_op', 'http' => 200];
            }
            $transaction->update(['status' => Transaction::STATUS_FAILED]);

            return ['ok' => true, 'message' => 'marked_failed', 'http' => 200];
        }

        if ($status !== 'success' && $status !== 'paid' && $status !== 'completed') {
            return ['ok' => false, 'message' => 'invalid_status', 'http' => 422];
        }

        $this->inventory->assignAfterPayment($transaction);

        return ['ok' => true, 'message' => 'processed', 'http' => 200];
    }
}
