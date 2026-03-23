<?php

namespace Tests\Feature;

use App\Models\Transaction;
use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class PortalUserVoucherLookupTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_web_voucher_lookup_returns_latest_assigned_voucher_without_mobile_token()
    {
        $voucher = Voucher::query()->create([
            'code' => 'WIFI-WEB001',
            'duration' => '1h',
            'price' => 15,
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
            'payment_method' => 'maya',
            'gateway_reference' => 'GH-WEBLOOKUP1',
            'status' => Transaction::STATUS_PAID,
            'voucher_id' => $voucher->id,
        ]);

        $response = $this->getJson('/portal/user-voucher?user_identifier=%2B639171234567');

        $response
            ->assertOk()
            ->assertJsonPath('voucher.code', 'WIFI-WEB001')
            ->assertJsonPath('voucher.payment_method', 'maya');
    }
}
