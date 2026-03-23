<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Voucher extends Model
{
    protected $fillable = [
        'code',
        'duration',
        'price',
        'status',
        'batch_id',
        'assigned_to',
        'assigned_at',
        'expires_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'assigned_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function isAssignable(): bool
    {
        return $this->status === 'unused'
            && $this->assigned_to === null;
    }
}
