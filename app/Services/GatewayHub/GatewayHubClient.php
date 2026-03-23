<?php

namespace App\Services\GatewayHub;

use Illuminate\Support\Str;

/**
 * Abstraction over GatewayHub — swap implementation for production SDK.
 */
class GatewayHubClient
{
    /**
     * @param  array{reference: string, amount: float, payment_method: string, user_identifier: string, duration: string}  $payload
     * @return array{payment_url: string, qr_code: ?string}
     */
    public function createPayment(array $payload): array
    {
        $base = config('gateway.mock_payment_url') ?: config('app.url').'/payment/mock';

        $paymentUrl = $base.(str_contains($base, '?') ? '&' : '?').http_build_query([
            'ref' => $payload['reference'],
            'amount' => $payload['amount'],
        ]);

        return [
            'payment_url' => $paymentUrl,
            'qr_code' => null,
        ];
    }

    public static function makeGatewayReference(): string
    {
        return 'GH-'.strtoupper(Str::random(12));
    }
}
