<?php

namespace Database\Seeders;

use App\Models\HotspotAccount;
use App\Models\Transaction;
use App\Models\Voucher;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class HotspotAccountVoucherSeeder extends Seeder
{
    public function run(): void
    {
        $accounts = [
            [
                'mobile_number' => '+639171234567',
                'user_id' => 'hotspot-demo-09171234567',
                'access_method' => 'direct',
                'vouchers' => [
                    [
                        'code' => 'TAGUM-DEMO-1001',
                        'duration' => '3h',
                        'status' => 'unused',
                        'payment_method' => 'gcash',
                        'gateway_reference' => 'GH-SEED-09171234567-001',
                        'assigned_at' => now()->subMinutes(10),
                        'expires_at' => null,
                    ],
                    [
                        'code' => 'TAGUM-DEMO-1002',
                        'duration' => '1h',
                        'status' => 'unused',
                        'payment_method' => 'maya',
                        'gateway_reference' => 'GH-SEED-09171234567-002',
                        'assigned_at' => now()->subMinutes(5),
                        'expires_at' => null,
                    ],
                    [
                        'code' => 'TAGUM-DEMO-1003',
                        'duration' => '1d',
                        'status' => 'expired',
                        'payment_method' => 'coins',
                        'gateway_reference' => 'GH-SEED-09171234567-003',
                        'assigned_at' => now()->subDay(),
                        'expires_at' => now()->subHours(2),
                    ],
                ],
            ],
            [
                'mobile_number' => '+639181234567',
                'user_id' => 'hotspot-demo-09181234567',
                'access_method' => 'qr',
                'vouchers' => [
                    [
                        'code' => 'TAGUM-SWITCH-2001',
                        'duration' => '1h',
                        'status' => 'unused',
                        'payment_method' => 'gcash',
                        'gateway_reference' => 'GH-SEED-09181234567-001',
                        'assigned_at' => now()->subMinutes(2),
                        'expires_at' => null,
                    ],
                ],
            ],
        ];

        foreach ($accounts as $accountSeed) {
            $account = HotspotAccount::query()->updateOrCreate(
                ['mobile_number' => $accountSeed['mobile_number']],
                [
                    'user_id' => $accountSeed['user_id'],
                    'last_official_ssid' => 'Tagum City WiFi',
                    'access_method' => $accountSeed['access_method'],
                    'last_verified_at' => now(),
                ]
            );

            $batchId = (string) Str::uuid();

            foreach ($accountSeed['vouchers'] as $voucherSeed) {
                $voucher = Voucher::query()->updateOrCreate(
                    ['code' => $voucherSeed['code']],
                    [
                        'duration' => $voucherSeed['duration'],
                        'price' => config('wifi.pricing.'.$voucherSeed['duration']),
                        'status' => $voucherSeed['status'],
                        'batch_id' => $batchId,
                        'assigned_to' => $account->mobile_number,
                        'assigned_at' => $voucherSeed['assigned_at'],
                        'expires_at' => $voucherSeed['expires_at'],
                    ]
                );

                Transaction::query()->updateOrCreate(
                    ['gateway_reference' => $voucherSeed['gateway_reference']],
                    [
                        'user_identifier' => $account->mobile_number,
                        'amount' => config('wifi.pricing.'.$voucherSeed['duration']),
                        'duration' => $voucherSeed['duration'],
                        'payment_method' => $voucherSeed['payment_method'],
                        'status' => Transaction::STATUS_PAID,
                        'voucher_id' => $voucher->id,
                    ]
                );
            }

            $this->command?->info(sprintf(
                'Seeded hotspot account %s with %d voucher(s)',
                $account->mobile_number,
                count($accountSeed['vouchers'])
            ));
        }
    }
}
