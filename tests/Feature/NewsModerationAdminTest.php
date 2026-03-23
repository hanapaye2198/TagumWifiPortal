<?php

namespace Tests\Feature;

use App\Models\ScrapedNews;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NewsModerationAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_edit_and_approve_scraped_news(): void
    {
        $user = User::factory()->create();
        $newsItem = ScrapedNews::query()->create([
            'url' => 'https://example.com/original',
            'title' => 'Original title',
            'content' => 'Original content',
            'image_url' => null,
            'source' => 'scraper',
            'status' => ScrapedNews::STATUS_PENDING,
            'category' => 'general',
        ]);

        $this->actingAs($user)
            ->put(route('news-moderation.update', ['newsItem' => $newsItem->id]), [
                'title' => 'Edited title',
                'content' => 'Edited article content',
            ])
            ->assertRedirect(route('news-moderation'));

        $this->actingAs($user)
            ->post(route('news-moderation.approve', ['newsItem' => $newsItem->id]))
            ->assertRedirect(route('news-moderation'));

        $newsItem->refresh();

        $this->assertSame('Edited title', $newsItem->title);
        $this->assertSame('Edited article content', $newsItem->content);
        $this->assertSame(ScrapedNews::STATUS_APPROVED, $newsItem->status);

        $this->getJson('/api/news')
            ->assertOk()
            ->assertJsonPath('data.0.title', 'Edited title');
    }
}
