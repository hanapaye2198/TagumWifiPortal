<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Voucher;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VoucherRedeemController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:32'],
        ]);

        $voucher = Voucher::query()->where('code', $validated['code'])->first();
        if ($voucher === null) {
            return response()->json(['message' => 'invalid_code'], 404);
        }

        if ($voucher->status !== 'unused') {
            return response()->json(['message' => 'voucher_not_redeemable', 'status' => $voucher->status], 422);
        }

        $seconds = match ($voucher->duration) {
            '1h' => 3600,
            '3h' => 10800,
            '1d' => 86400,
            default => 3600,
        };

        $voucher->update([
            'status' => 'active',
            'expires_at' => now()->addSeconds($seconds),
        ]);

        return response()->json([
            'message' => 'session_started',
            'expires_at' => $voucher->fresh()->expires_at?->toIso8601String(),
            'duration' => $voucher->duration,
        ]);
    }
}
