<?php

use App\Http\Controllers\Api\NewsImportController;
use App\Http\Controllers\Api\PaymentInitiateController;
use App\Http\Controllers\Api\PaymentWebhookController;
use App\Http\Controllers\Api\UserVoucherController;
use App\Http\Controllers\Api\VoucherRedeemController;
use Illuminate\Support\Facades\Route;

Route::post('/news/import', [NewsImportController::class, 'import'])
    ->middleware('news.import');

Route::post('/payments/initiate', PaymentInitiateController::class)->middleware('throttle:60,1');
Route::post('/payments/webhook', PaymentWebhookController::class)->middleware('throttle:120,1');
Route::get('/user/voucher', UserVoucherController::class)->middleware('throttle:60,1');
Route::post('/vouchers/redeem', VoucherRedeemController::class)->middleware('throttle:30,1');
