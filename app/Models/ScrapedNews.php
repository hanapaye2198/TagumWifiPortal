<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ScrapedNews extends Model
{
    protected $table = 'scraped_news';

    protected $fillable = [
        'url',
        'title',
        'content',
        'image_url',
        'source',
        'status',
        'category',
    ];

    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
}
