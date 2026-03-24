<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Voucher;
use App\Support\VoucherLookupPayload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserVouchersController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $token = config('gateway.mobile_api_token');
        if (is_string($token) && $token !== '') {
            $bearer = $request->bearerToken();
            if ($bearer !== $token) {
                return response()->json(['message' => 'unauthorized'], 401);
            }
        }

        $identifier = $request->query('user_identifier');
        if (! is_string($identifier) || $identifier === '') {
            return response()->json(['message' => 'user_identifier_required'], 422);
        }

        $vouchers = Voucher::query()
            ->where('assigned_to', $identifier)
            ->orderByDesc('assigned_at')
            ->orderByDesc('id')
            ->get();

        return response()->json([
            'vouchers' => VoucherLookupPayload::collection($vouchers),
            'instructions' => VoucherLookupPayload::instructions(),
        ]);
    }
}
