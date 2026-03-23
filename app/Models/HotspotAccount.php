<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HotspotAccount extends Model
{
    protected $fillable = [
        'mobile_number',
        'user_id',
        'last_official_ssid',
        'access_method',
        'last_verified_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'last_verified_at' => 'datetime',
        ];
    }
}
