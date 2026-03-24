<?php

namespace App\Support;

use App\Models\Voucher;
use Illuminate\Support\Collection;

class VoucherLookupPayload
{
    public static function instructions(): string
    {
        return 'Connect to TagumWiFi hotspot and enter this code when prompted. Session time starts when you connect.';
    }

    /**
     * @return array<string, mixed>
     */
    public static function item(Voucher $voucher): array
    {
        return [
            'code' => $voucher->code,
            'duration' => $voucher->duration,
            'price' => (float) $voucher->price,
            'status' => $voucher->status,
            'assigned_at' => $voucher->assigned_at?->toIso8601String(),
            'expires_at' => $voucher->expires_at?->toIso8601String(),
            'payment_method' => $voucher->transactions()->latest('id')->value('payment_method'),
        ];
    }

    /**
     * @param  Collection<int, Voucher>  $vouchers
     * @return array<int, array<string, mixed>>
     */
    public static function collection(Collection $vouchers): array
    {
        return $vouchers
            ->map(static fn (Voucher $voucher): array => self::item($voucher))
            ->values()
            ->all();
    }
}
