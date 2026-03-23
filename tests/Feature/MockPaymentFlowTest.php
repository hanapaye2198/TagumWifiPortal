<?php

namespace Tests\Feature;

use App\Models\Transaction;
use App\Models\Voucher;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class MockPaymentFlowTest extends TestCase
{
    use RefreshDatabase;

    public function test_mock_payment_page_marks_transaction_paid_and_assigns_voucher()
    {
        $voucher = Voucher::query()->create([
            'code' => 'WIFI-READY1',
            'duration' => '3h',
            'price' => 35,
            'status' => 'unused',
            'batch_id' => (string) Str::uuid(),
            'assigned_to' => null,
            'assigned_at' => null,
            'expires_at' => null,
        ]);

        $transaction = Transaction::query()->create([
            'user_identifier' => '+639171234567',
            'amount' => 35,
            'duration' => '3h',
            'payment_method' => 'gcash',
            'gateway_reference' => 'GH-TESTFLOW01',
            'status' => Transaction::STATUS_PENDING,
            'voucher_id' => null,
        ]);

        $response = $this->get('/payment/mock?ref='.$transaction->gateway_reference);

        $response
            ->assertOk()
            ->assertSee('Mock payment completed')
            ->assertSee($voucher->code);

        $transaction->refresh();
        $voucher->refresh();

        $this->assertSame(Transaction::STATUS_PAID, $transaction->status);
        $this->assertSame($voucher->id, $transaction->voucher_id);
        $this->assertSame($transaction->user_identifier, $voucher->assigned_to);
        $this->assertNotNull($voucher->assigned_at);
    }
}
