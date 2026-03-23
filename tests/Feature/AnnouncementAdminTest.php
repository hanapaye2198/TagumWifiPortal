<?php

namespace Tests\Feature;

use App\Models\Announcement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AnnouncementAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_create_and_publish_an_announcement_for_the_mobile_app(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('announcements.store'), [
                'title' => 'Power interruption advisory',
                'summary' => 'Power maintenance will affect hotspot access.',
                'body' => "Work starts at 10:00 PM.\n\nExpect brief downtime in pilot sites.",
                'category' => 'city-hall',
                'priority' => 'urgent',
                'office_id' => 'city-information-office',
                'barangay_id' => 'magugpo-east',
                'is_pinned' => true,
                'tags' => 'wifi, maintenance',
            ])
            ->assertRedirect(route('announcements'));

        $announcement = Announcement::query()->firstOrFail();

        $this->assertSame(Announcement::STATUS_DRAFT, $announcement->status);
        $this->assertNull($announcement->approved_at);

        $this->actingAs($user)
            ->post(route('announcements.approve', $announcement))
            ->assertRedirect(route('announcements'));

        $announcement->refresh();

        $this->assertSame(Announcement::STATUS_APPROVED, $announcement->status);
        $this->assertNotNull($announcement->approved_at);

        $this->getJson('/api/announcements')
            ->assertOk()
            ->assertJsonPath('data.0.title', 'Power interruption advisory')
            ->assertJsonPath('data.0.priority', 'urgent')
            ->assertJsonPath('data.0.tags.0', 'wifi')
            ->assertJsonPath('data.0.tags.1', 'maintenance');
    }
}
