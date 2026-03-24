<?php

namespace App\Http\Controllers;

use App\Models\Voucher;
use App\Support\VoucherLookupPayload;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PortalUserVouchersLookupController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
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
