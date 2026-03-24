<?php

namespace Tests\Feature\Api;

use App\Models\Transaction;
use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class UserVouchersListTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_vouchers_endpoint_returns_all_assigned_vouchers_newest_first(): void
    {
        $expiredVoucher = Voucher::query()->create([
            'code' => 'WIFI-OLD001',
            'duration' => '1h',
            'price' => 15,
            'status' => 'expired',
            'batch_id' => (string) Str::uuid(),
            'assigned_to' => '+639171234567',
            'assigned_at' => now()->subDay(),
            'expires_at' => now()->subHours(20),
        ]);

        $latestVoucher = Voucher::query()->create([
            'code' => 'WIFI-NEW001',
            'duration' => '3h',
            'price' => 35,
            'status' => 'unused',
            'batch_id' => (string) Str::uuid(),
            'assigned_to' => '+639171234567',
            'assigned_at' => now(),
            'expires_at' => null,
        ]);

        Voucher::query()->create([
            'code' => 'WIFI-OTHER01',
            'duration' => '1d',
            'price' => 120,
            'status' => 'unused',
            'batch_id' => (string) Str::uuid(),
            'assigned_to' => '+639181111111',
            'assigned_at' => now(),
            'expires_at' => null,
        ]);

        Transaction::query()->create([
            'user_identifier' => '+639171234567',
            'amount' => 15,
            'duration' => '1h',
            'payment_method' => 'maya',
            'gateway_reference' => 'GH-LIST-OLD',
            'status' => Transaction::STATUS_PAID,
            'voucher_id' => $expiredVoucher->id,
        ]);

        Transaction::query()->create([
            'user_identifier' => '+639171234567',
            'amount' => 35,
            'duration' => '3h',
            'payment_method' => 'gcash',
            'gateway_reference' => 'GH-LIST-NEW',
            'status' => Transaction::STATUS_PAID,
            'voucher_id' => $latestVoucher->id,
        ]);

        $response = $this->getJson('/api/user/vouchers?user_identifier=%2B639171234567');

        $response
            ->assertOk()
            ->assertJsonPath('vouchers.0.code', 'WIFI-NEW001')
            ->assertJsonPath('vouchers.0.payment_method', 'gcash')
            ->assertJsonPath('vouchers.1.code', 'WIFI-OLD001')
            ->assertJsonPath('vouchers.1.payment_method', 'maya')
            ->assertJsonCount(2, 'vouchers');
    }
}
