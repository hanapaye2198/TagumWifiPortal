<?php

namespace Tests\Feature\Api;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WifiVoucherPlansTest extends TestCase
{
    use RefreshDatabase;

    public function test_mobile_voucher_plan_endpoint_returns_backend_aligned_plans()
    {
        $response = $this->getJson('/api/wifi/voucher-plans');

        $response
            ->assertOk()
            ->assertJsonCount(3)
            ->assertJsonPath('0.id', '1h')
            ->assertJsonPath('1.id', '3h')
            ->assertJsonPath('2.id', '1d');
    }
}
