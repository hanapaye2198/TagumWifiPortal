<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Voucher;
use App\Support\VoucherLookupPayload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserVoucherController extends Controller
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

        /** @var Voucher|null $voucher */
        $voucher = Voucher::query()
            ->where('assigned_to', $identifier)
            ->whereIn('status', ['unused', 'active'])
            ->orderByDesc('assigned_at')
            ->first();

        if ($voucher === null) {
            return response()->json([
                'message' => 'no_voucher_for_user',
                'voucher' => null,
            ], 404);
        }

        return response()->json([
            'voucher' => VoucherLookupPayload::item($voucher),
            'instructions' => VoucherLookupPayload::instructions(),
        ]);
    }
}
