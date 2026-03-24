<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifyNewsImportBearer
{
    /**
     * In local/testing, allow imports without a token for easier development.
     * In non-local environments, require NEWS_IMPORT_BEARER_TOKEN and a matching bearer token.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $secret = trim((string) config('services.news_import.secret'));

        if ($secret === '') {
            if (app()->environment(['local', 'testing'])) {
                return $next($request);
            }

            return response()->json([
                'message' => 'News import bearer token is not configured.',
            ], 503);
        }

        $token = $request->bearerToken();

        if ($token === null || ! hash_equals($secret, $token)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        return $next($request);
    }
}
