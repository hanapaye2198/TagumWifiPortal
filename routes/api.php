<?php

use App\Http\Controllers\Api\NewsImportController;
use App\Http\Controllers\Api\MobileContentController;
use App\Http\Controllers\Api\PaymentInitiateController;
use App\Http\Controllers\Api\PaymentWebhookController;
use App\Http\Controllers\Api\PortalRegistrationController;
use App\Http\Controllers\Api\UserVoucherController;
use App\Http\Controllers\Api\UserVouchersController;
use App\Http\Controllers\Api\VoucherRedeemController;
use App\Http\Controllers\Api\WifiVoucherPlansController;
use Illuminate\Support\Facades\Route;

Route::post('/news/import', [NewsImportController::class, 'import'])
    ->middleware('news.import');

Route::get('/announcements', [MobileContentController::class, 'announcements'])->middleware('throttle:60,1');
Route::get('/news', [MobileContentController::class, 'news'])->middleware('throttle:60,1');
Route::get('/barangays', [MobileContentController::class, 'barangays'])->middleware('throttle:60,1');
Route::get('/offices', [MobileContentController::class, 'offices'])->middleware('throttle:60,1');
Route::get('/services', [MobileContentController::class, 'services'])->middleware('throttle:60,1');
Route::get('/emergency/alerts', [MobileContentController::class, 'emergencyAlerts'])->middleware('throttle:60,1');
Route::get('/emergency/guides', [MobileContentController::class, 'emergencyGuides'])->middleware('throttle:60,1');
Route::get('/tourism/places', [MobileContentController::class, 'tourismPlaces'])->middleware('throttle:60,1');
Route::post('/portal/registrations', PortalRegistrationController::class)->middleware('throttle:30,1');
Route::post('/payments/initiate', PaymentInitiateController::class)->middleware('throttle:60,1');
Route::post('/payments/webhook', PaymentWebhookController::class)->middleware('throttle:120,1');
Route::get('/user/voucher', UserVoucherController::class)->middleware('throttle:60,1');
Route::get('/user/vouchers', UserVouchersController::class)->middleware('throttle:60,1');
Route::post('/vouchers/redeem', VoucherRedeemController::class)->middleware('throttle:30,1');
Route::get('/wifi/voucher-plans', WifiVoucherPlansController::class)->middleware('throttle:60,1');
