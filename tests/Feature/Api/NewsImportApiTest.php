<?php

namespace Tests\Feature\Api;

use App\Models\ScrapedNews;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NewsImportApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_news_import_requires_matching_bearer_token_when_configured(): void
    {
        config(['services.news_import.secret' => 'top-secret-token']);

        $payload = [
            'title' => 'Imported article',
            'content' => 'Imported content',
            'image_url' => 'https://example.com/image.jpg',
            'source' => 'scraper',
            'url' => 'https://example.com/story?utm_source=newsletter',
            'status' => 'pending',
            'category' => 'general',
        ];

        $this->postJson('/api/news/import', $payload)
            ->assertUnauthorized();

        $this->withHeader('Authorization', 'Bearer wrong-token')
            ->postJson('/api/news/import', $payload)
            ->assertUnauthorized();

        $this->withHeader('Authorization', 'Bearer top-secret-token')
            ->postJson('/api/news/import', $payload)
            ->assertCreated()
            ->assertJsonPath('duplicate', false);
    }

    public function test_news_import_normalizes_urls_and_rejects_duplicate_variants(): void
    {
        config(['services.news_import.secret' => 'top-secret-token']);

        $firstPayload = [
            'title' => 'First import',
            'content' => 'Imported content',
            'image_url' => null,
            'source' => 'scraper',
            'url' => 'https://example.com/story/?utm_source=newsletter&id=42&fbclid=abc',
            'status' => 'pending',
            'category' => 'general',
        ];

        $secondPayload = [
            ...$firstPayload,
            'title' => 'Duplicate import',
            'url' => 'https://example.com/story?id=42',
        ];

        $this->withHeader('Authorization', 'Bearer top-secret-token')
            ->postJson('/api/news/import', $firstPayload)
            ->assertCreated()
            ->assertJsonPath('data.url', 'https://example.com/story?id=42');

        $this->withHeader('Authorization', 'Bearer top-secret-token')
            ->postJson('/api/news/import', $secondPayload)
            ->assertStatus(409)
            ->assertJsonPath('duplicate', true);

        $this->assertDatabaseCount((new ScrapedNews())->getTable(), 1);
    }
}
