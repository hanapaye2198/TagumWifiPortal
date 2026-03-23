<?php

namespace Tests\Feature\Api;

use App\Models\HotspotAccount;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PortalRegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_returns_normalized_mobile_identity_for_official_hotspot()
    {
        $response = $this->postJson('/api/portal/registrations', [
            'mobileNumber' => '0917 123 4567',
            'scannedWifiQr' => [
                'isTagumOfficial' => true,
            ],
        ]);

        $response
            ->assertStatus(201)
            ->assertJson([
                'mobileNumber' => '+639171234567',
            ])
            ->assertJsonStructure([
                'userId',
                'registeredAt',
            ]);

        $this->assertDatabaseHas('hotspot_accounts', [
            'mobile_number' => '+639171234567',
            'access_method' => null,
        ]);
    }

    public function test_registration_rejects_non_official_hotspot_context()
    {
        $response = $this->postJson('/api/portal/registrations', [
            'mobileNumber' => '0917 123 4567',
            'scannedWifiQr' => [
                'isTagumOfficial' => false,
            ],
        ]);

        $response
            ->assertStatus(422)
            ->assertJson([
                'message' => 'official_hotspot_required',
            ]);
    }

    public function test_registration_reuses_existing_hotspot_account_for_same_mobile_number(): void
    {
        $existing = HotspotAccount::query()->create([
            'mobile_number' => '+639171234567',
            'user_id' => 'hotspot-existing',
            'last_official_ssid' => 'Tagum City WiFi',
            'access_method' => 'qr',
            'last_verified_at' => now()->subDay(),
        ]);

        $response = $this->postJson('/api/portal/registrations', [
            'mobileNumber' => '0917 123 4567',
            'scannedWifiQr' => [
                'isTagumOfficial' => true,
                'ssid' => 'Tagum City WiFi',
                'accessMethod' => 'direct',
            ],
        ]);

        $response
            ->assertStatus(200)
            ->assertJson([
                'mobileNumber' => '+639171234567',
                'userId' => 'hotspot-existing',
            ]);

        $existing->refresh();

        $this->assertSame('direct', $existing->access_method);
        $this->assertSame('Tagum City WiFi', $existing->last_official_ssid);
        $this->assertNotNull($existing->last_verified_at);
    }
}
