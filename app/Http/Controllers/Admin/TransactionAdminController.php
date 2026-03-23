<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Inertia\Inertia;
use Inertia\Response;

class TransactionAdminController extends Controller
{
    public function __invoke(): Response
    {
        $rows = Transaction::query()
            ->with('voucher')
            ->orderByDesc('id')
            ->limit(200)
            ->get();

        return Inertia::render('admin/transactions', [
            'transactions' => $rows->map(function (Transaction $t) {
                return [
                    'id' => (string) $t->id,
                    'user_identifier' => $t->user_identifier,
                    'amount' => (float) $t->amount,
                    'duration' => $t->duration,
                    'payment_method' => $t->payment_method,
                    'gateway_reference' => $t->gateway_reference,
                    'status' => $t->status,
                    'voucher_id' => $t->voucher_id ? (string) $t->voucher_id : null,
                    'voucher_code' => $t->voucher?->code,
                    'created_at' => $t->created_at->toIso8601String(),
                    'updated_at' => $t->updated_at->toIso8601String(),
                ];
            })->values()->all(),
        ]);
    }
}
