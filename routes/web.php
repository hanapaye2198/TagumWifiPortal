<?php

use App\Http\Controllers\Admin\AnnouncementAdminController;
use App\Http\Controllers\Admin\NewsModerationController;
use App\Http\Controllers\Admin\TransactionAdminController;
use App\Http\Controllers\Admin\VoucherAdminController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\MockPaymentController;
use App\Http\Controllers\PortalUserVoucherLookupController;
use App\Http\Controllers\PortalUserVouchersLookupController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', HomeController::class)->name('home');

Route::get('payment/mock', MockPaymentController::class)->name('payment.mock');
Route::get('portal/user-voucher', PortalUserVoucherLookupController::class)->name('portal.user-voucher');
Route::get('portal/user-vouchers', PortalUserVouchersLookupController::class)->name('portal.user-vouchers');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    Route::get('announcements', [AnnouncementAdminController::class, 'index'])->name('announcements');
    Route::post('announcements', [AnnouncementAdminController::class, 'store'])->name('announcements.store');
    Route::put('announcements/{announcement}', [AnnouncementAdminController::class, 'update'])->name('announcements.update');
    Route::post('announcements/{announcement}/approve', [AnnouncementAdminController::class, 'approve'])->name('announcements.approve');
    Route::post('announcements/{announcement}/draft', [AnnouncementAdminController::class, 'draft'])->name('announcements.draft');
    Route::delete('announcements/{announcement}', [AnnouncementAdminController::class, 'destroy'])->name('announcements.destroy');

    Route::get('news-moderation', [NewsModerationController::class, 'index'])->name('news-moderation');
    Route::put('news-moderation/{newsItem}', [NewsModerationController::class, 'update'])->name('news-moderation.update');
    Route::post('news-moderation/{newsItem}/approve', [NewsModerationController::class, 'approve'])->name('news-moderation.approve');
    Route::post('news-moderation/{newsItem}/reject', [NewsModerationController::class, 'reject'])->name('news-moderation.reject');
    Route::post('news-moderation/{newsItem}/restore', [NewsModerationController::class, 'restore'])->name('news-moderation.restore');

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
