<?php

namespace Tests\Feature\Api;

use Tests\TestCase;

class MobileContentEndpointsTest extends TestCase
{
    public function test_mobile_content_endpoints_return_live_query_envelopes(): void
    {
        $this->getJson('/api/announcements')
            ->assertOk()
            ->assertJsonPath('source', 'live')
            ->assertJsonPath('data.0.id', 'wifi-rollout-23-barangays');

        $this->getJson('/api/news')
            ->assertOk()
            ->assertJsonPath('source', 'live')
            ->assertJsonCount(0, 'data');

        $this->getJson('/api/barangays')
            ->assertOk()
            ->assertJsonPath('source', 'live')
            ->assertJsonPath('data.1.id', 'magugpo-east')
            ->assertJsonPath('data.1.isPilot', true);

        $this->getJson('/api/offices')
            ->assertOk()
            ->assertJsonPath('source', 'live')
            ->assertJsonPath('data.0.id', 'city-information-office');

        $this->getJson('/api/services')
            ->assertOk()
            ->assertJsonPath('source', 'live')
            ->assertJsonPath('data.4.id', 'disaster-response');

        $this->getJson('/api/emergency/alerts')
            ->assertOk()
            ->assertJsonPath('source', 'live')
            ->assertJsonPath('data.0.id', 'operations-standby');

        $this->getJson('/api/emergency/guides')
            ->assertOk()
            ->assertJsonPath('source', 'live')
            ->assertJsonPath('data.0.id', 'flood-readiness');

        $this->getJson('/api/tourism/places')
            ->assertOk()
            ->assertJsonPath('source', 'live')
            ->assertJsonPath('data.0.id', 'freedom-park');
    }
}
