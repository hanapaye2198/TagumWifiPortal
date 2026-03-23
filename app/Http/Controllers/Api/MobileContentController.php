<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Models\ScrapedNews;
use App\Support\MobileAppContent;
use Illuminate\Http\JsonResponse;

class MobileContentController extends Controller
{
    public function announcements(): JsonResponse
    {
        $approvedAnnouncements = Announcement::query()
            ->approved()
            ->orderByDesc('is_pinned')
            ->orderByDesc('approved_at')
            ->orderByDesc('id')
            ->get();

        if ($approvedAnnouncements->isNotEmpty()) {
            return $this->respond(
                $approvedAnnouncements->map(
                    fn (Announcement $announcement) => $announcement->toMobileArray(),
                )->values()->all()
            );
        }

        return $this->respond(MobileAppContent::announcements());
    }

    public function news(): JsonResponse
    {
        $items = ScrapedNews::query()
            ->approved()
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->limit(20)
            ->get();

        return $this->respond(
            $items->map(fn (ScrapedNews $item) => $item->toPublicArray())->values()->all()
        );
    }

    public function barangays(): JsonResponse
    {
        return $this->respond(MobileAppContent::barangays());
    }

    public function offices(): JsonResponse
    {
        return $this->respond(MobileAppContent::offices());
    }

    public function services(): JsonResponse
    {
        return $this->respond(MobileAppContent::serviceCategories());
    }

    public function emergencyAlerts(): JsonResponse
    {
        return $this->respond(MobileAppContent::emergencyAlerts());
    }

    public function emergencyGuides(): JsonResponse
    {
        return $this->respond(MobileAppContent::emergencyGuides());
    }

    public function tourismPlaces(): JsonResponse
    {
        return $this->respond(MobileAppContent::tourismPlaces());
    }

    /**
     * @param  array<int, array<string, mixed>>  $data
     */
    private function respond(array $data): JsonResponse
    {
        return response()->json([
            'data' => $data,
            'lastUpdated' => now()->toIso8601String(),
            'source' => 'live',
        ]);
    }
}
