<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use App\Services\GatewayHub\GatewayHubClient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PaymentInitiateController extends Controller
{
    public function __invoke(Request $request, GatewayHubClient $gateway): JsonResponse
    {
        $validated = $request->validate([
            'duration' => ['required', Rule::in(['1h', '3h', '1d'])],
            'payment_method' => ['required', Rule::in(['gcash', 'maya', 'coins'])],
            'user_identifier' => ['required', 'string', 'max:255'],
        ]);

        $amount = config('wifi.pricing.'.$validated['duration']);
        if ($amount === null) {
            return response()->json(['message' => 'invalid_pricing'], 500);
        }

        $gatewayReference = GatewayHubClient::makeGatewayReference();

        $transaction = Transaction::query()->create([
            'user_identifier' => $validated['user_identifier'],
            'amount' => $amount,
            'duration' => $validated['duration'],
            'payment_method' => $validated['payment_method'],
            'gateway_reference' => $gatewayReference,
            'status' => Transaction::STATUS_PENDING,
            'voucher_id' => null,
        ]);

        $payment = $gateway->createPayment([
            'reference' => $gatewayReference,
            'amount' => (float) $amount,
            'payment_method' => $validated['payment_method'],
            'user_identifier' => $validated['user_identifier'],
            'duration' => $validated['duration'],
        ]);

        return response()->json([
            'transaction_id' => $transaction->id,
            'gateway_reference' => $gatewayReference,
            'amount' => (float) $amount,
            'duration' => $validated['duration'],
            'payment_method' => $validated['payment_method'],
            'payment_url' => $payment['payment_url'],
            'qr_code' => $payment['qr_code'],
        ], 201);
    }
}
