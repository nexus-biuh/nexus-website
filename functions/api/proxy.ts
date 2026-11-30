/**
 * Cloudflare Pages Function: /api/proxy
 *
 * Routes frontend workbench requests from Nexus Data Lab (Cloudflare Pages)
 * to self-hosted empirical lab compute backends (FastAPI, DuckDB, PostGIS, Ollama)
 * exposed over Cloudflare Tunnels (`https://api.nexusdatalab.org`).
 *
 * Responsibilities:
 *  1. Strict path allowlisting to prevent SSRF or arbitrary open proxying
 *  2. CORS header management & OPTIONS preflight handling
 *  3. Lightweight per-IP sliding-window rate limiting at the edge isolate level
 *  4. Upstream timeout enforcement so sleeping tunnels fail fast to client JSON snapshots
 */

export interface ProxyEnv {
  LAB_TUNNEL_ORIGIN?: string;
  ALLOWED_ORIGINS?: string;
  PROXY_TIMEOUT_MS?: string;
  RATE_LIMIT_RPM?: string;
  CF_ACCESS_CLIENT_ID?: string;
  CF_ACCESS_CLIENT_SECRET?: string;
}

export interface PagesEventContext<Env = ProxyEnv> {
  request: Request;
  env: Env;
  params: Record<string, string | string[]>;
  waitUntil: (promise: Promise<unknown>) => void;
  next: (input?: Request | string, init?: RequestInit) => Promise<Response>;
}

const ALLOWED_PATH_PREFIXES = [
  '/health',
  '/api/v1/health',
  '/api/v1/trade/flow',
  '/api/v1/network/shock',
  '/api/v1/hs/classify',
  '/api/v1/spatial/gwr',
] as const;

interface RateBucket {
  count: number;
  windowStartMs: number;
}

const isolateRateBuckets = new Map<string, RateBucket>();

function resolveCorsOrigin(requestOrigin: string | null, allowedCsv: string): string {
  if (!requestOrigin) return '*';
  if (allowedCsv.trim() === '*') return '*';
  const allowedList = allowedCsv
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return allowedList.includes(requestOrigin) ? requestOrigin : allowedList[0] ?? '*';
}

function buildCorsHeaders(corsOrigin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': corsOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-Nexus-Client, X-Requested-With',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function checkRateLimit(clientIp: string, limitPerMinute: number): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const windowMs = 60_000;
  const current = isolateRateBuckets.get(clientIp);

  if (!current || now - current.windowStartMs >= windowMs) {
    isolateRateBuckets.set(clientIp, { count: 1, windowStartMs: now });
    return { allowed: true, remaining: Math.max(0, limitPerMinute - 1) };
  }

  if (current.count >= limitPerMinute) {
    return { allowed: false, remaining: 0 };
  }

  current.count += 1;
  return { allowed: true, remaining: Math.max(0, limitPerMinute - current.count) };
}

function isAllowedTargetPath(path: string): boolean {
  if (!path.startsWith('/') || path.includes('..') || path.startsWith('//')) {
    return false;
  }
  return ALLOWED_PATH_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`) || path.startsWith(`${prefix}?`));
}

export const onRequestOptions = async (context: PagesEventContext): Promise<Response> => {
  const origin = context.request.headers.get('Origin');
  const corsOrigin = resolveCorsOrigin(origin, context.env.ALLOWED_ORIGINS ?? '*');
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(corsOrigin),
  });
};

export const onRequest = async (context: PagesEventContext): Promise<Response> => {
  const { request, env } = context;
  const origin = request.headers.get('Origin');
  const corsOrigin = resolveCorsOrigin(origin, env.ALLOWED_ORIGINS ?? '*');
  const corsHeaders = buildCorsHeaders(corsOrigin);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (request.method !== 'GET' && request.method !== 'POST') {
    return Response.json(
      { error: 'Method Not Allowed', allowed: ['GET', 'POST', 'OPTIONS'] },
      { status: 405, headers: corsHeaders },
    );
  }

  const clientIp = request.headers.get('CF-Connecting-IP') ?? 'anonymous-edge-client';
  const rpmLimit = Number.parseInt(env.RATE_LIMIT_RPM ?? '60', 10) || 60;
  const rateStatus = checkRateLimit(clientIp, rpmLimit);

  if (!rateStatus.allowed) {
    return Response.json(
      {
        error: 'Rate limit exceeded on Nexus Edge Proxy',
        fallbackRecommended: true,
        retryAfterSeconds: 60,
      },
      {
        status: 429,
        headers: {
          ...corsHeaders,
          'Retry-After': '60',
          'X-RateLimit-Limit': String(rpmLimit),
          'X-RateLimit-Remaining': '0',
        },
      },
    );
  }

  const incomingUrl = new URL(request.url);
  const requestedPath = incomingUrl.searchParams.get('path') ?? '/health';

  if (!isAllowedTargetPath(requestedPath)) {
    return Response.json(
      {
        error: 'Forbidden upstream endpoint path',
        requestedPath,
        allowedPrefixes: ALLOWED_PATH_PREFIXES,
      },
      { status: 403, headers: corsHeaders },
    );
  }

  const upstreamOrigin = (env.LAB_TUNNEL_ORIGIN ?? 'https://api.nexusdatalab.org').replace(/\/+$/, '');
  const targetUrl = new URL(requestedPath, `${upstreamOrigin}/`);

  // Forward additional non-reserved query parameters when present
  incomingUrl.searchParams.forEach((value, key) => {
    if (key !== 'path') {
      targetUrl.searchParams.append(key, value);
    }
  });

  const timeoutMs = Number.parseInt(env.PROXY_TIMEOUT_MS ?? '6000', 10) || 6000;
  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort('Upstream tunnel timeout'), timeoutMs);

  const upstreamHeaders = new Headers({
    Accept: 'application/json',
    'User-Agent': 'NexusDataLab-EdgeProxy/1.0',
    'X-Forwarded-By': 'cloudflare-pages-proxy',
  });

  const contentType = request.headers.get('Content-Type');
  if (contentType) {
    upstreamHeaders.set('Content-Type', contentType);
  }

  // Optional Cloudflare Access Service Token headers for Zero-Trust protected lab tunnels
  if (env.CF_ACCESS_CLIENT_ID && env.CF_ACCESS_CLIENT_SECRET) {
    upstreamHeaders.set('CF-Access-Client-Id', env.CF_ACCESS_CLIENT_ID);
    upstreamHeaders.set('CF-Access-Client-Secret', env.CF_ACCESS_CLIENT_SECRET);
  }

  const startedAt = Date.now();

  try {
    const upstreamResponse = await fetch(targetUrl.toString(), {
      method: request.method,
      headers: upstreamHeaders,
      body: request.method === 'POST' ? await request.text() : undefined,
      signal: controller.signal,
    });

    const elapsedMs = Date.now() - startedAt;
    const responseBody = await upstreamResponse.text();

    return new Response(responseBody, {
      status: upstreamResponse.status,
      headers: {
        ...corsHeaders,
        'Content-Type': upstreamResponse.headers.get('Content-Type') ?? 'application/json; charset=utf-8',
        'Cache-Control': request.method === 'GET' ? 'public, max-age=15' : 'no-store',
        'X-Nexus-Upstream': upstreamOrigin,
        'X-Nexus-Latency-Ms': String(elapsedMs),
        'X-RateLimit-Limit': String(rpmLimit),
        'X-RateLimit-Remaining': String(rateStatus.remaining),
      },
    });
  } catch (err) {
    const elapsedMs = Date.now() - startedAt;
    const message = err instanceof Error ? err.message : 'Cloudflare Tunnel unreachable';

    return Response.json(
      {
        status: 'tunnel_offline',
        error: 'Lab compute tunnel is currently sleeping or unreachable.',
        detail: message,
        upstreamOrigin,
        requestedPath,
        elapsedMs,
        fallbackRecommended: true,
      },
      {
        status: 503,
        headers: {
          ...corsHeaders,
          'X-Nexus-Tunnel-Status': 'sleeping',
          'X-Nexus-Latency-Ms': String(elapsedMs),
        },
      },
    );
  } finally {
    clearTimeout(timeoutHandle);
  }
};

