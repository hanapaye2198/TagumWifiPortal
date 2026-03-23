<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\PaymentWebhookService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentWebhookController extends Controller
{
    public function __invoke(Request $request, PaymentWebhookService $webhooks): JsonResponse
    {
        if (! $webhooks->validateSignature($request)) {
            return response()->json(['message' => 'invalid_signature'], 401);
        }

        $data = $request->json()->all();
        if ($data === []) {
            $data = $request->all();
        }

        $result = $webhooks->handle([
            'reference' => $data['reference'] ?? $data['gateway_reference'] ?? null,
            'status' => $data['status'] ?? '',
        ]);

        return response()->json(['message' => $result['message']], $result['http']);
    }
}
