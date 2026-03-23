<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ScrapedNews;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class NewsImportController extends Controller
{
    /**
     * Accept scraped news from the Node microservice. Duplicates are rejected by unique URL.
     */
    public function import(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:500',
            'content' => 'nullable|string|max:10000',
            'image_url' => 'nullable|string|max:2048',
            'source' => 'required|string|max:255',
            'url' => 'required|string|max:768',
            'status' => 'nullable|string|in:pending,approved,rejected',
            'category' => 'nullable|string|max:64',
        ]);

        $validated['status'] = $validated['status'] ?? 'pending';

        if (ScrapedNews::where('url', $validated['url'])->exists()) {
            Log::debug('News import duplicate skipped', ['url' => $validated['url']]);

            return response()->json([
                'message' => 'Duplicate article URL',
                'duplicate' => true,
            ], 409);
        }

        $record = ScrapedNews::create([
            'url' => $validated['url'],
            'title' => $validated['title'],
            'content' => $validated['content'] ?? null,
            'image_url' => $validated['image_url'] ?? null,
            'source' => $validated['source'],
            'status' => $validated['status'],
            'category' => $validated['category'] ?? null,
        ]);

        Log::debug('News import stored', ['id' => $record->id, 'url' => $record->url]);

        return response()->json([
            'message' => 'Imported',
            'duplicate' => false,
            'data' => $record->toArray(),
        ], 201);
    }
}
