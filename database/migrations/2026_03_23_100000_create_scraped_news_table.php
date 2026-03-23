<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('scraped_news', function (Blueprint $table) {
            $table->id();
            // InnoDB utf8mb4 unique index limit (~768 chars); long URLs must fit for dedupe key
            $table->string('url', 768)->unique();
            $table->string('title', 500);
            $table->text('content')->nullable();
            $table->string('image_url', 2048)->nullable();
            $table->string('source', 255);
            $table->string('status', 32)->default('pending');
            $table->string('category', 64)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scraped_news');
    }
};
