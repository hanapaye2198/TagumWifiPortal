<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ScrapedNews;
use App\Support\CanonicalUrl;
use Illuminate\Database\QueryException;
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

        $validated['url'] = CanonicalUrl::normalize($validated['url']);
        $validated['status'] = $validated['status'] ?? 'pending';

        try {
            $record = ScrapedNews::create([
                'url' => $validated['url'],
                'title' => $validated['title'],
                'content' => $validated['content'] ?? null,
                'image_url' => $validated['image_url'] ?? null,
                'source' => $validated['source'],
                'status' => $validated['status'],
                'category' => $validated['category'] ?? null,
            ]);
        } catch (QueryException $exception) {
            if (! $this->isDuplicateUrlViolation($exception)) {
                throw $exception;
            }

            Log::debug('News import duplicate skipped', ['url' => $validated['url']]);

            return response()->json([
                'message' => 'Duplicate article URL',
                'duplicate' => true,
            ], 409);
        }

        Log::debug('News import stored', ['id' => $record->id, 'url' => $record->url]);

        return response()->json([
            'message' => 'Imported',
            'duplicate' => false,
            'data' => $record->toArray(),
        ], 201);
    }

    private function isDuplicateUrlViolation(QueryException $exception): bool
    {
        $sqlState = (string) $exception->getCode();
        $message = strtolower($exception->getMessage());

        return in_array($sqlState, ['23000', '23505'], true)
            || str_contains($message, 'duplicate')
            || str_contains($message, 'unique')
            || str_contains($message, 'scraped_news_url_unique');
    }
}
