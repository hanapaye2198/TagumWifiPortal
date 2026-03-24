import type { QueryEnvelope } from '@/types/models';

const DEFAULT_API_TIMEOUT_MS = 10000;

export class ApiRequestError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, '');
}

export function getApiBaseUrl() {
  const rawBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  return rawBaseUrl ? trimTrailingSlash(rawBaseUrl) : null;
}

export function getApiRootUrl() {
  const baseUrl = getApiBaseUrl();

  if (!baseUrl) {
    return null;
  }

  return baseUrl.endsWith('/api') ? baseUrl.slice(0, -4) : baseUrl;
}

export function isBackendConfigured() {
  return Boolean(getApiBaseUrl());
}

function buildUrl(path: string) {
  const baseUrl = getApiBaseUrl();

  if (!baseUrl) {
    throw new ApiRequestError('Backend API is not configured. Set EXPO_PUBLIC_API_BASE_URL to enable live requests.');
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  if (normalizedPath.startsWith('/api/')) {
    return `${baseUrl}${normalizedPath}`;
  }

  if (baseUrl.endsWith('/api')) {
    return `${baseUrl}${normalizedPath}`;
  }

  return `${baseUrl}/api${normalizedPath}`;
}

function normalizeErrorMessage(payload: unknown, fallbackMessage: string) {
  if (!payload || typeof payload !== 'object') {
    return fallbackMessage;
  }

  const candidate = payload as { message?: unknown; error?: unknown };

  if (typeof candidate.message === 'string' && candidate.message.trim()) {
    return candidate.message;
  }

  if (typeof candidate.error === 'string' && candidate.error.trim()) {
    return candidate.error;
  }

  return fallbackMessage;
}

function isQueryEnvelope<T>(value: unknown): value is QueryEnvelope<T> {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as Partial<QueryEnvelope<T>>;
  return 'data' in candidate && typeof candidate.lastUpdated === 'string' && typeof candidate.source === 'string';
}

export function normalizeQueryEnvelope<T>(payload: T | QueryEnvelope<T>): QueryEnvelope<T> {
  if (isQueryEnvelope<T>(payload)) {
    return {
      ...payload,
      source: 'live',
    };
  }

  return {
    data: payload,
    lastUpdated: new Date().toISOString(),
    source: 'live',
  };
}

export function unwrapApiPayload<T>(payload: T | { data: T }): T {
  if (!payload || typeof payload !== 'object' || !('data' in payload)) {
    return payload as T;
  }

  return (payload as { data: T }).data;
}

export async function requestJson<T>(
  path: string,
  options?: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    headers?: Record<string, string>;
    timeoutMs?: number;
  }
): Promise<T> {
  const { method = 'GET', body, headers, timeoutMs = DEFAULT_API_TIMEOUT_MS } = options ?? {};
  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(buildUrl(path), {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsedPayload: unknown = null;

    if (rawText) {
      try {
        parsedPayload = JSON.parse(rawText) as unknown;
      } catch {
        parsedPayload = null;
      }
    }

    if (!response.ok) {
      throw new ApiRequestError(
        normalizeErrorMessage(parsedPayload, `Backend request failed with status ${response.status}.`),
        response.status
      );
    }

    return parsedPayload as T;
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw error;
    }

    if (error instanceof Error && error.name === 'AbortError') {
      throw new ApiRequestError('Backend request timed out. Check the API server and network connection.');
    }

    throw new ApiRequestError(
      error instanceof Error ? error.message : 'The backend request could not be completed.'
    );
  } finally {
    clearTimeout(timeoutHandle);
  }
}
