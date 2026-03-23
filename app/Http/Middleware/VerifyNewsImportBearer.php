<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifyNewsImportBearer
{
    /**
     * When NEWS_IMPORT_BEARER_TOKEN is set, require Authorization: Bearer {token}.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $secret = config('services.news_import.secret');

        if ($secret === null || $secret === '') {
            return $next($request);
        }

        $token = $request->bearerToken();

        if ($token === null || ! hash_equals($secret, $token)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        return $next($request);
    }
}
