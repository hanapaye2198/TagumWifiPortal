<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\ScrapedNews;
use App\Support\MobileAppContent;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $announcements = Announcement::query()
            ->approved()
            ->orderByDesc('is_pinned')
            ->orderByDesc('approved_at')
            ->limit(4)
            ->get();

        $news = ScrapedNews::query()
            ->approved()
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->limit(4)
            ->get();

        return Inertia::render('welcome', [
            'announcements' => $announcements->isNotEmpty()
                ? $announcements->map(fn (Announcement $announcement) => [
                    'id' => $announcement->id,
                    'title' => $announcement->title,
                    'content' => $announcement->summaryText(),
                    'created_at' => ($announcement->approved_at ?? $announcement->created_at)?->toIso8601String(),
                ])->values()->all()
                : collect(MobileAppContent::announcements())->take(4)->map(fn (array $item, int $index) => [
                    'id' => $index + 1,
                    'title' => $item['title'],
                    'content' => $item['summary'],
                    'created_at' => $item['publishedAt'],
                ])->values()->all(),
            'news' => $news->map(fn (ScrapedNews $item) => $item->toWelcomeFeedArray())->values()->all(),
        ]);
    }
}
