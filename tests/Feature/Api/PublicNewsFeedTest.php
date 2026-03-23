<?php

namespace Tests\Feature\Api;

use App\Models\ScrapedNews;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicNewsFeedTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_news_feed_returns_only_approved_items(): void
    {
        ScrapedNews::query()->create([
            'url' => 'https://example.com/pending',
            'title' => 'Pending article',
            'content' => 'Pending content',
            'image_url' => null,
            'source' => 'scraper',
            'status' => ScrapedNews::STATUS_PENDING,
            'category' => 'general',
        ]);

        $approved = ScrapedNews::query()->create([
            'url' => 'https://example.com/approved',
            'title' => 'Approved article',
            'content' => 'Approved content with enough detail to build a summary.',
            'image_url' => 'https://example.com/image.jpg',
            'source' => 'scraper',
            'status' => ScrapedNews::STATUS_APPROVED,
            'category' => 'technology',
        ]);

        ScrapedNews::query()->create([
            'url' => 'https://example.com/rejected',
            'title' => 'Rejected article',
            'content' => 'Rejected content',
            'image_url' => null,
            'source' => 'scraper',
            'status' => ScrapedNews::STATUS_REJECTED,
            'category' => 'general',
        ]);

        $this->getJson('/api/news')
            ->assertOk()
            ->assertJsonPath('source', 'live')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', (string) $approved->id)
            ->assertJsonPath('data.0.title', 'Approved article')
            ->assertJsonPath('data.0.source', 'scraper')
            ->assertJsonPath('data.0.url', 'https://example.com/approved')
            ->assertJsonPath('data.0.imageUrl', 'https://example.com/image.jpg')
            ->assertJsonMissing(['title' => 'Pending article'])
            ->assertJsonMissing(['title' => 'Rejected article']);
    }
}
