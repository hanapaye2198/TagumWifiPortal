<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('hotspot_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('mobile_number')->unique();
            $table->string('user_id')->unique();
            $table->string('last_official_ssid')->nullable();
            $table->string('access_method', 20)->nullable();
            $table->timestamp('last_verified_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('hotspot_accounts');
    }
};
