<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Services\PaymentWebhookService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class MockPaymentController extends Controller
{
    public function __invoke(Request $request, PaymentWebhookService $webhooks): Response
    {
        $reference = $request->query('ref');
        $status = strtolower((string) $request->query('status', 'paid'));

        $result = $webhooks->handle([
            'reference' => is_string($reference) ? $reference : '',
            'status' => $status,
        ]);

        $transaction = null;
        if (is_string($reference) && $reference !== '') {
            $transaction = Transaction::query()
                ->with('voucher')
                ->where('gateway_reference', $reference)
                ->first();
        }

        return response()->view('payment.mock', [
            'headline' => $this->headlineFor($transaction, $result['message']),
            'message' => $this->messageFor($transaction, $result['message']),
            'statusCode' => $result['http'],
            'transaction' => $transaction,
        ], $result['http']);
    }

    private function headlineFor(?Transaction $transaction, string $message): string
    {
        if ($transaction?->voucher !== null) {
            return 'Mock payment completed';
        }

        return match ($message) {
            'marked_failed' => 'Mock payment marked as failed',
            'transaction_not_found' => 'Unknown payment reference',
            'missing_reference' => 'Missing payment reference',
            'transaction_already_failed' => 'Payment already failed',
            default => 'Payment processed',
        };
    }

    private function messageFor(?Transaction $transaction, string $message): string
    {
        if ($transaction?->voucher !== null) {
            return 'The transaction is marked paid and a voucher has been assigned. Return to the mobile app and refresh if the code is not shown yet.';
        }

        return match ($message) {
            'processed' => 'The transaction was accepted, but no voucher is attached yet. Check inventory or retry once stock is available.',
            'marked_failed' => 'The transaction is now marked failed. You can close this page and try another checkout attempt.',
            'transaction_not_found' => 'No matching transaction was found for this mock payment URL.',
            'missing_reference' => 'This mock payment URL is missing the required reference.',
            'transaction_already_failed' => 'This transaction was already marked failed and cannot be promoted to paid.',
            'already_processed' => 'This transaction was already processed earlier.',
            default => 'The payment request finished. Return to the app to inspect the latest voucher status.',
        };
    }
}
