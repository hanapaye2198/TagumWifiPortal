<?php

return [

    /*
    |--------------------------------------------------------------------------
    | GatewayHub (payment abstraction)
    |--------------------------------------------------------------------------
    */
    'webhook_secret' => env('GATEWAY_WEBHOOK_SECRET', ''),

    'signing_header' => env('GATEWAY_SIGNING_HEADER', 'X-Gateway-Signature'),

    'mock_payment_url' => env('GATEWAY_MOCK_PAYMENT_URL', ''),

    'mobile_api_token' => env('MOBILE_API_TOKEN', ''),

];
