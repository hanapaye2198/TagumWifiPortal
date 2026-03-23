<?php

namespace Database\Seeders;

use App\Models\Voucher;
use App\Support\VoucherCodeGenerator;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class VoucherDemoSeeder extends Seeder
{
    public function run(): void
    {
        $batch = Str::uuid()->toString();
        $codes = VoucherCodeGenerator::generateUniqueBatch(6);

        foreach ($codes as $i => $code) {
            $durations = ['1h', '3h', '1h', '1d', '3h', '1h'];
            $duration = $durations[$i % count($durations)];
            Voucher::query()->create([
                'code' => $code,
                'duration' => $duration,
                'price' => config('wifi.pricing.'.$duration),
                'status' => 'unused',
                'batch_id' => $batch,
                'assigned_to' => null,
                'assigned_at' => null,
                'expires_at' => null,
            ]);
        }
    }
}
