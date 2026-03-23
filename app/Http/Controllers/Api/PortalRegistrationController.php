<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\HotspotAccount;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PortalRegistrationController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'mobileNumber' => ['required', 'string', 'max:32'],
            'scannedWifiQr' => ['nullable', 'array'],
            'scannedWifiQr.isTagumOfficial' => ['nullable', 'boolean'],
            'scannedWifiQr.ssid' => ['nullable', 'string', 'max:255'],
            'scannedWifiQr.accessMethod' => ['nullable', 'string', 'in:qr,direct'],
        ]);

        $mobileNumber = $this->normalizePhilippineMobileNumber($validated['mobileNumber']);
        if ($mobileNumber === null) {
            return response()->json(['message' => 'invalid_mobile_number'], 422);
        }

        if (data_get($validated, 'scannedWifiQr.isTagumOfficial') !== true) {
            return response()->json(['message' => 'official_hotspot_required'], 422);
        }

        $ssid = data_get($validated, 'scannedWifiQr.ssid');
        $accessMethod = data_get($validated, 'scannedWifiQr.accessMethod');

        /** @var HotspotAccount $account */
        $account = HotspotAccount::query()->firstOrCreate(
            ['mobile_number' => $mobileNumber],
            ['user_id' => 'hotspot-'.Str::lower(Str::ulid())]
        );
        $statusCode = $account->wasRecentlyCreated ? 201 : 200;

        $account->forceFill([
            'last_official_ssid' => is_string($ssid) && $ssid !== '' ? $ssid : null,
            'access_method' => is_string($accessMethod) && $accessMethod !== '' ? $accessMethod : null,
            'last_verified_at' => now(),
        ])->save();

        return response()->json([
            'mobileNumber' => $mobileNumber,
            'userId' => $account->user_id,
            'registeredAt' => $account->created_at?->toIso8601String() ?? now()->toIso8601String(),
        ], $statusCode);
    }

    private function normalizePhilippineMobileNumber(string $input): ?string
    {
        $digitsOnly = preg_replace('/\D+/', '', trim($input)) ?? '';

        if (str_starts_with($digitsOnly, '0') && strlen($digitsOnly) === 11) {
            return '+63'.substr($digitsOnly, 1);
        }

        if (str_starts_with($digitsOnly, '9') && strlen($digitsOnly) === 10) {
            return '+63'.$digitsOnly;
        }

        if (str_starts_with($digitsOnly, '639') && strlen($digitsOnly) === 12) {
            return '+'.$digitsOnly;
        }

        return null;
    }
}
