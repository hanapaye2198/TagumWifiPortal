<?php

namespace App\Support;

class CanonicalUrl
{
    /**
     * @var array<int, string>
     */
    private const TRACKING_QUERY_KEYS = [
        'fbclid',
        'gclid',
        'dclid',
        'mc_cid',
        'mc_eid',
        'igshid',
        'mkt_tok',
        'yclid',
        'rb_clickid',
        's_cid',
        'ref_src',
    ];

    public static function normalize(string $url): string
    {
        $candidate = trim($url);

        if ($candidate === '') {
            return '';
        }

        $parts = parse_url($candidate);

        if ($parts === false || ! isset($parts['scheme'], $parts['host'])) {
            return $candidate;
        }

        $scheme = strtolower((string) $parts['scheme']);
        $host = strtolower((string) $parts['host']);
        $path = preg_replace('#/{2,}#', '/', (string) ($parts['path'] ?? '/')) ?: '/';

        if ($path !== '/') {
            $path = rtrim($path, '/');
            if ($path === '') {
                $path = '/';
            }
        }

        $normalized = "{$scheme}://{$host}";

        if (isset($parts['port']) && ! self::isDefaultPort($scheme, (int) $parts['port'])) {
            $normalized .= ':' . $parts['port'];
        }

        $normalized .= $path;

        $query = self::normalizeQuery($parts['query'] ?? null);

        if ($query !== '') {
            $normalized .= '?' . $query;
        }

        return $normalized;
    }

    private static function isDefaultPort(string $scheme, int $port): bool
    {
        return ($scheme === 'http' && $port === 80)
            || ($scheme === 'https' && $port === 443);
    }

    private static function normalizeQuery(?string $query): string
    {
        if ($query === null || trim($query) === '') {
            return '';
        }

        parse_str($query, $params);

        if (! is_array($params) || $params === []) {
            return '';
        }

        self::removeTrackingParams($params);

        if ($params === []) {
            return '';
        }

        self::sortRecursive($params);

        return http_build_query($params, '', '&', PHP_QUERY_RFC3986);
    }

    /**
     * @param  array<string|int, mixed>  $params
     */
    private static function removeTrackingParams(array &$params): void
    {
        foreach (array_keys($params) as $key) {
            $normalizedKey = strtolower((string) $key);

            if (
                str_starts_with($normalizedKey, 'utm_')
                || in_array($normalizedKey, self::TRACKING_QUERY_KEYS, true)
            ) {
                unset($params[$key]);
                continue;
            }

            if (is_array($params[$key])) {
                self::removeTrackingParams($params[$key]);

                if ($params[$key] === []) {
                    unset($params[$key]);
                }
            }
        }
    }

    /**
     * @param  array<string|int, mixed>  $params
     */
    private static function sortRecursive(array &$params): void
    {
        foreach ($params as &$value) {
            if (is_array($value)) {
                self::sortRecursive($value);
            }
        }

        ksort($params);
    }
}
