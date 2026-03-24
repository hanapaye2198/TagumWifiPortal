<?php

namespace Tests\Feature;

use App\Models\Transaction;
use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class PortalUserVouchersLookupTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_web_voucher_list_lookup_returns_all_assigned_vouchers_without_mobile_token(): void
    {
        $olderVoucher = Voucher::query()->create([
            'code' => 'WIFI-WEB100',
            'duration' => '1h',
            'price' => 15,
            'status' => 'expired',
            'batch_id' => (string) Str::uuid(),
            'assigned_to' => '+639171234567',
            'assigned_at' => now()->subHours(8),
            'expires_at' => now()->subHours(3),
        ]);

        $newerVoucher = Voucher::query()->create([
            'code' => 'WIFI-WEB200',
            'duration' => '3h',
            'price' => 35,
            'status' => 'unused',
            'batch_id' => (string) Str::uuid(),
            'assigned_to' => '+639171234567',
            'assigned_at' => now(),
            'expires_at' => null,
        ]);

        Transaction::query()->create([
            'user_identifier' => '+639171234567',
            'amount' => 15,
            'duration' => '1h',
            'payment_method' => 'coins',
            'gateway_reference' => 'GH-WEBLIST-OLD',
            'status' => Transaction::STATUS_PAID,
            'voucher_id' => $olderVoucher->id,
        ]);

        Transaction::query()->create([
            'user_identifier' => '+639171234567',
            'amount' => 35,
            'duration' => '3h',
            'payment_method' => 'maya',
            'gateway_reference' => 'GH-WEBLIST-NEW',
            'status' => Transaction::STATUS_PAID,
            'voucher_id' => $newerVoucher->id,
        ]);

        $response = $this->getJson('/portal/user-vouchers?user_identifier=%2B639171234567');

        $response
            ->assertOk()
            ->assertJsonPath('vouchers.0.code', 'WIFI-WEB200')
            ->assertJsonPath('vouchers.0.payment_method', 'maya')
            ->assertJsonPath('vouchers.1.code', 'WIFI-WEB100')
            ->assertJsonPath('vouchers.1.payment_method', 'coins')
            ->assertJsonCount(2, 'vouchers');
    }
}
