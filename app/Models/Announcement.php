<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Announcement extends Model
{
    public const STATUS_DRAFT = 'draft';

    public const STATUS_APPROVED = 'approved';

    public const STATUSES = [
        self::STATUS_DRAFT,
        self::STATUS_APPROVED,
    ];

    public const CATEGORIES = [
        'city-hall',
        'health',
        'education',
        'traffic',
        'tourism',
        'disaster',
        'social-welfare',
    ];

    public const PRIORITIES = [
        'standard',
        'priority',
        'urgent',
    ];

    protected $fillable = [
        'title',
        'summary',
        'body',
        'category',
        'priority',
        'office_id',
        'barangay_id',
        'tags',
        'is_pinned',
        'status',
        'approved_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tags' => 'array',
            'is_pinned' => 'boolean',
            'approved_at' => 'datetime',
        ];
    }

    public function scopeApproved(Builder $query): Builder
    {
        return $query
            ->where('status', self::STATUS_APPROVED)
            ->whereNotNull('approved_at');
    }

    /**
     * @return array<string, mixed>
     */
    public function toAdminArray(): array
    {
        return [
            'id' => (string) $this->id,
            'title' => $this->title,
            'summary' => $this->summaryText(),
            'body' => (string) ($this->body ?? ''),
            'category' => $this->category,
            'priority' => $this->priority,
            'officeId' => $this->office_id,
            'barangayId' => $this->barangay_id,
            'tags' => array_values($this->tags ?? []),
            'isPinned' => $this->is_pinned,
            'status' => $this->status,
            'createdAt' => $this->created_at?->toIso8601String(),
            'updatedAt' => $this->updated_at?->toIso8601String(),
            'approvedAt' => $this->approved_at?->toIso8601String(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toMobileArray(): array
    {
        return [
            'id' => (string) $this->id,
            'title' => $this->title,
            'summary' => $this->summaryText(),
            'body' => $this->bodyParagraphs(),
            'category' => $this->category,
            'publishedAt' => ($this->approved_at ?? $this->created_at)?->toIso8601String(),
            'isPinned' => $this->is_pinned,
            'priority' => $this->priority,
            'officeId' => $this->office_id,
            'barangayId' => $this->barangay_id,
            'tags' => array_values($this->tags ?? []),
        ];
    }

    public function summaryText(): string
    {
        $summary = trim((string) $this->summary);
        if ($summary !== '') {
            return $summary;
        }

        $body = preg_replace('/\s+/u', ' ', trim((string) $this->body)) ?? '';
        if ($body !== '') {
            return Str::limit($body, 180);
        }

        return $this->title;
    }

    /**
     * @return array<int, string>
     */
    public function bodyParagraphs(): array
    {
        $body = trim((string) $this->body);
        if ($body === '') {
            return [$this->summaryText()];
        }

        $normalized = str_replace(["\r\n", "\r"], "\n", $body);
        $paragraphs = preg_split('/\n{2,}/', $normalized) ?: [];

        $cleaned = array_values(array_filter(array_map(
            static fn (string $paragraph): string => trim($paragraph),
            $paragraphs,
        )));

        return $cleaned !== [] ? $cleaned : [$this->summaryText()];
    }
}
