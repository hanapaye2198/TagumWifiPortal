<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Optional: create a single admin user from env. Run only when explicitly invoked.
 *
 * php artisan db:seed --class=ProductionAdminSeeder
 *
 * Required .env: ADMIN_SEED_EMAIL, ADMIN_SEED_PASSWORD, ADMIN_SEED_NAME (optional)
 */
class ProductionAdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_SEED_EMAIL');
        $password = env('ADMIN_SEED_PASSWORD');

        if (! is_string($email) || $email === '' || ! is_string($password) || $password === '') {
            $this->command?->warn('Skipped: set ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD in .env');

            return;
        }

        if (User::query()->where('email', $email)->exists()) {
            $this->command?->warn("Skipped: user already exists ({$email})");

            return;
        }

        User::query()->create([
            'name' => env('ADMIN_SEED_NAME', 'Administrator'),
            'email' => $email,
            'password' => Hash::make($password),
            'email_verified_at' => now(),
        ]);

        $this->command?->info("Admin user created: {$email}");
    }
}
