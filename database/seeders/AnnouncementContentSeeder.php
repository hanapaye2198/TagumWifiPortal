<?php

namespace Database\Seeders;

use App\Support\MobileAppContent;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class AnnouncementContentSeeder extends Seeder
{
    public function run(): void
    {
        $items = MobileAppContent::announcements();

        foreach ($items as $item) {
            $publishedAt = isset($item['publishedAt']) ? Carbon::parse($item['publishedAt']) : now();
            $body = implode("\n\n", $item['body'] ?? []);

            DB::table('announcements')->updateOrInsert(
                ['title' => $item['title']],
                [
                    'summary' => $item['summary'],
                    'body' => $body !== '' ? $body : null,
                    'category' => $item['category'],
                    'priority' => $item['priority'],
                    'office_id' => $item['officeId'],
                    'barangay_id' => $item['barangayId'] ?? null,
                    'tags' => json_encode(array_values($item['tags'] ?? []), JSON_THROW_ON_ERROR),
                    'is_pinned' => (bool) ($item['isPinned'] ?? false),
                    'status' => 'approved',
                    'approved_at' => $publishedAt,
                    'created_at' => $publishedAt,
                    'updated_at' => $publishedAt,
                ],
            );
        }
    }
}
