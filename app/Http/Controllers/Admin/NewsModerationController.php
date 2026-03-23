<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ScrapedNews;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class NewsModerationController extends Controller
{
    public function index(): Response
    {
        $items = ScrapedNews::query()
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('admin/news-moderation', [
            'items' => $items->map(fn (ScrapedNews $item) => $item->toAdminArray())->values()->all(),
        ]);
    }

    public function update(Request $request, ScrapedNews $newsItem): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:500'],
            'content' => ['nullable', 'string', 'max:10000'],
        ]);

        $newsItem->update([
            'title' => trim($validated['title']),
            'content' => trim((string) ($validated['content'] ?? '')) ?: null,
        ]);

        return to_route('news-moderation')->with('success', 'News item updated.');
    }

    public function approve(ScrapedNews $newsItem): RedirectResponse
    {
        $newsItem->update(['status' => ScrapedNews::STATUS_APPROVED]);

        return to_route('news-moderation')->with('success', 'News item approved.');
    }

    public function reject(ScrapedNews $newsItem): RedirectResponse
    {
        $newsItem->update(['status' => ScrapedNews::STATUS_REJECTED]);

        return to_route('news-moderation')->with('success', 'News item rejected.');
    }

    public function restore(ScrapedNews $newsItem): RedirectResponse
    {
        $newsItem->update(['status' => ScrapedNews::STATUS_PENDING]);

        return to_route('news-moderation')->with('success', 'News item restored to pending.');
    }
}
