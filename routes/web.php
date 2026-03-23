<?php

use App\Http\Controllers\Admin\TransactionAdminController;
use App\Http\Controllers\Admin\VoucherAdminController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::get('announcements', function () {
        return Inertia::render('admin/announcements');
    })->name('announcements');

    Route::get('news-moderation', function () {
        return Inertia::render('admin/news-moderation');
    })->name('news-moderation');

    Route::get('analytics', function () {
        return Inertia::render('admin/analytics');
    })->name('analytics');

    Route::get('admin/vouchers', [VoucherAdminController::class, 'index'])->name('vouchers');
    Route::post('admin/vouchers/bulk', [VoucherAdminController::class, 'bulkStore'])->name('vouchers.bulk');
    Route::post('admin/vouchers/{voucher}/activate', [VoucherAdminController::class, 'activate'])->name('vouchers.activate');
    Route::post('admin/vouchers/{voucher}/expire', [VoucherAdminController::class, 'expire'])->name('vouchers.expire');
    Route::delete('admin/vouchers/{voucher}', [VoucherAdminController::class, 'destroy'])->name('vouchers.destroy');

    Route::get('admin/transactions', TransactionAdminController::class)->name('transactions');

    Route::redirect('vouchers', '/admin/vouchers');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
