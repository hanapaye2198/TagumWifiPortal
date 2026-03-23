<?php

namespace Tests\Feature\Api;

use App\Models\Announcement;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicAnnouncementFeedTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_feed_falls_back_to_static_announcements_when_no_database_rows_are_approved(): void
    {
        Announcement::query()->create([
            'title' => 'Draft only announcement',
            'summary' => 'This should stay private.',
            'body' => 'Draft content',
            'category' => 'city-hall',
            'priority' => 'standard',
            'office_id' => 'city-information-office',
            'barangay_id' => null,
            'tags' => ['draft'],
            'is_pinned' => false,
            'status' => Announcement::STATUS_DRAFT,
            'approved_at' => null,
        ]);

        $this->getJson('/api/announcements')
            ->assertOk()
            ->assertJsonPath('source', 'live')
            ->assertJsonPath('data.0.id', 'wifi-rollout-23-barangays')
            ->assertJsonMissing(['title' => 'Draft only announcement']);
    }

    public function test_public_feed_returns_only_approved_database_announcements(): void
    {
        Announcement::query()->create([
            'title' => 'Draft maintenance advisory',
            'summary' => 'This draft should not be visible.',
            'body' => 'Draft body',
            'category' => 'traffic',
            'priority' => 'standard',
            'office_id' => 'city-engineering-office',
            'barangay_id' => null,
            'tags' => ['draft'],
            'is_pinned' => false,
            'status' => Announcement::STATUS_DRAFT,
            'approved_at' => null,
        ]);

        $approved = Announcement::query()->create([
            'title' => 'Approved maintenance advisory',
            'summary' => 'Service will pause briefly during scheduled maintenance.',
            'body' => "First paragraph.\n\nSecond paragraph.",
            'category' => 'city-hall',
            'priority' => 'priority',
            'office_id' => 'city-information-office',
            'barangay_id' => 'magugpo-east',
            'tags' => ['wifi', 'maintenance'],
            'is_pinned' => true,
            'status' => Announcement::STATUS_APPROVED,
            'approved_at' => now(),
        ]);

        $this->getJson('/api/announcements')
            ->assertOk()
            ->assertJsonPath('source', 'live')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', (string) $approved->id)
            ->assertJsonPath('data.0.title', 'Approved maintenance advisory')
            ->assertJsonPath('data.0.summary', 'Service will pause briefly during scheduled maintenance.')
            ->assertJsonPath('data.0.body.0', 'First paragraph.')
            ->assertJsonPath('data.0.body.1', 'Second paragraph.')
            ->assertJsonPath('data.0.officeId', 'city-information-office')
            ->assertJsonPath('data.0.barangayId', 'magugpo-east')
            ->assertJsonPath('data.0.isPinned', true)
            ->assertJsonMissing(['title' => 'Draft maintenance advisory'])
            ->assertJsonMissing(['id' => 'wifi-rollout-23-barangays']);
    }
}
