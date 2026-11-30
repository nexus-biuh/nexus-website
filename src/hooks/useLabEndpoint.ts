import { useCallback, useEffect, useRef, useState } from 'react';
import type { z } from 'zod';
import { buildProxyUrl, HealthCheckResponseSchema } from '../config/endpoints';
import type { ConnectionState, EndpointContractSchema, EndpointMode } from '../types';

export interface UseLabEndpointOptions<T> {
  contract: EndpointContractSchema;
  schema: z.ZodType<T>;
  initialMode?: EndpointMode;
  requestPayload?: Record<string, unknown>;
}

export interface UseLabEndpointResult<T> {
  data: T | null;
  loading: boolean;
  mode: EndpointMode;
  setMode: (next: EndpointMode) => void;
  connectionState: ConnectionState;
  latencyMs: number | null;
  statusNote: string;
  error: string | null;
  lastCheckedAt: string | null;
  refresh: () => void;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Resilient data hook for Nexus Data Lab interactive workbenches.
 *
 * When `mode === 'live'`, probes `GET /health` via the Cloudflare Pages Function proxy
 * (`/api/proxy?path=...`), then calls the live compute tunnel (`FastAPI`/`DuckDB`/`Ollama`).
 * If the tunnel is sleeping, unreachable, or returns non-JSON in static preview, it
 * seamlessly falls back to the Zod-validated JSON snapshot in `/public/fallback-data/`.
 */
export function useLabEndpoint<T>({
  contract,
  schema,
  initialMode = 'live',
  requestPayload,
}: UseLabEndpointOptions<T>): UseLabEndpointResult<T> {
  const [mode, setMode] = useState<EndpointMode>(initialMode);
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [connectionState, setConnectionState] = useState<ConnectionState>(
    initialMode === 'live' ? 'checking' : 'cached-manual',
  );
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [statusNote, setStatusNote] = useState<string>('Initializing workbench telemetry…');
  const [error, setError] = useState<string | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  const payloadRef = useRef(requestPayload);
  payloadRef.current = requestPayload;

  const loadFallbackSnapshot = useCallback(
    async (reasonNote: string, nextState: 'cached-fallback' | 'cached-manual') => {
      const fallbackRes = await fetch(contract.fallbackJsonPath, {
        headers: { Accept: 'application/json' },
      });
      if (!fallbackRes.ok) {
        throw new Error(`Fallback snapshot HTTP ${fallbackRes.status} (${contract.fallbackJsonPath})`);
      }
      const rawJson: unknown = await fallbackRes.json();
      const parsed = schema.parse(rawJson);
      setData(parsed);
      setConnectionState(nextState);
      setStatusNote(reasonNote);
      setLastCheckedAt(new Date().toISOString());
      setError(null);
    },
    [contract.fallbackJsonPath, schema],
  );

  useEffect(() => {
    let cancelled = false;

    async function executeLoad() {
      setLoading(true);
      setError(null);

      if (mode === 'cached') {
        try {
          const t0 = performance.now();
          await loadFallbackSnapshot(
            'Demo Snapshot active — serving verified local JSON snapshot.',
            'cached-manual',
          );
          if (!cancelled) {
            setLatencyMs(Math.max(1, Math.round(performance.now() - t0)));
          }
        } catch (err) {
          if (!cancelled) {
            setConnectionState('error');
            setError(err instanceof Error ? err.message : 'Failed to load cached snapshot');
          }
        } finally {
          if (!cancelled) setLoading(false);
        }
        return;
      }

      // Mode === 'live': Step 1 — Ping GET /health through Cloudflare Pages Proxy
      setConnectionState('checking');
      setStatusNote(`Pinging Cloudflare Tunnel (${contract.healthPath})…`);
      const startedAt = performance.now();

      try {
        const healthUrl = buildProxyUrl(contract.healthPath);
        const healthRes = await fetchWithTimeout(
          healthUrl,
          { headers: { Accept: 'application/json', 'X-Nexus-Client': 'workbench-v1' } },
          contract.timeoutMs,
        );

        const contentType = healthRes.headers.get('content-type') ?? '';
        if (!healthRes.ok || !contentType.includes('application/json')) {
          throw new Error(`Tunnel health probe returned ${healthRes.status}`);
        }

        const healthJson: unknown = await healthRes.json();
        const healthCheck = HealthCheckResponseSchema.safeParse(healthJson);
        if (!healthCheck.success) {
          throw new Error('Upstream tunnel is sleeping');
        }

        // Step 2 — Health check passed; query the live endpoint
        const liveUrl = buildProxyUrl(contract.endpointPath);
        const bodyPayload = payloadRef.current ?? contract.requestExample;
        const liveRes = await fetchWithTimeout(
          liveUrl,
          {
            method: contract.method,
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
              'X-Nexus-Client': 'workbench-v1',
            },
            body: contract.method === 'POST' ? JSON.stringify(bodyPayload) : undefined,
          },
          contract.timeoutMs + 1200,
        );

        if (!liveRes.ok) {
          throw new Error(`Live endpoint returned HTTP ${liveRes.status}`);
        }

        const rawPayload: unknown = await liveRes.json();
        const validated = schema.parse(rawPayload);

        if (!cancelled) {
          const rtt = Math.max(1, Math.round(performance.now() - startedAt));
          setData(validated);
          setLatencyMs(rtt);
          setConnectionState('live');
          setStatusNote(`Connected via Cloudflare Tunnel (${contract.upstreamService})`);
          setLastCheckedAt(new Date().toISOString());
        }
      } catch {
        // Automatic zero-downtime fallback to cached snapshot
        if (!cancelled) {
          try {
            const fallbackStart = performance.now();
            await loadFallbackSnapshot(
              'Tunnel offline or sleeping — automatically switched to verified cached snapshot.',
              'cached-fallback',
            );
            if (!cancelled) {
              setLatencyMs(Math.max(1, Math.round(performance.now() - fallbackStart)));
            }
          } catch (fallbackErr) {
            if (!cancelled) {
              setConnectionState('error');
              setError(
                fallbackErr instanceof Error
                  ? fallbackErr.message
                  : 'Both live tunnel and local snapshot failed.',
              );
            }
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void executeLoad();
    return () => {
      cancelled = true;
    };
  }, [contract, loadFallbackSnapshot, mode, refreshTick, schema]);

  const refresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  return {
    data,
    loading,
    mode,
    setMode,
    connectionState,
    latencyMs,
    statusNote,
    error,
    lastCheckedAt,
    refresh,
  };
}

