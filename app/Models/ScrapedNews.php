<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class ScrapedNews extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_APPROVED = 'approved';

    public const STATUS_REJECTED = 'rejected';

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

    public function scopeApproved(Builder $query): Builder
    {
        return $query->where('status', self::STATUS_APPROVED);
    }

    /**
     * @return array<string, mixed>
     */
    public function toAdminArray(): array
    {
        return [
            'id' => (string) $this->id,
            'title' => $this->title,
            'content' => (string) ($this->content ?? ''),
            'source' => $this->source,
            'url' => $this->url,
            'image_url' => $this->image_url,
            'status' => $this->status,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublicArray(): array
    {
        return [
            'id' => (string) $this->id,
            'title' => $this->title,
            'summary' => $this->summaryText(),
            'content' => (string) ($this->content ?? ''),
            'source' => $this->source,
            'url' => $this->url,
            'imageUrl' => $this->image_url,
            'category' => $this->category,
            'publishedAt' => ($this->updated_at ?? $this->created_at)?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toWelcomeFeedArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'content' => $this->summaryText(),
            'image' => $this->image_url,
            'url' => $this->url,
            'created_at' => ($this->updated_at ?? $this->created_at)?->toIso8601String(),
        ];
    }

    public function summaryText(): string
    {
        $content = preg_replace('/\s+/u', ' ', trim((string) $this->content)) ?? '';

        if ($content !== '') {
            return Str::limit($content, 180);
        }

        return $this->title;
    }
}
