<?php

namespace App\Http\Controllers;

use App\Models\Voucher;
use App\Support\VoucherLookupPayload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PortalUserVoucherLookupController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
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
