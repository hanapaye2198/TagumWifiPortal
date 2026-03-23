<?php

return [

    'pricing' => [
        '1h' => (float) env('VOUCHER_PRICE_1H', 15),
        '3h' => (float) env('VOUCHER_PRICE_3H', 35),
        '1d' => (float) env('VOUCHER_PRICE_1D', 120),
    ],

];
