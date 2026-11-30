import { z } from 'zod';
import type { EndpointContractSchema } from '../types';

export const PROXY_BASE_URL = '/api/proxy';
export const PUBLIC_TUNNEL_HOST = 'https://api.nexusdatalab.org';

/* ---------- Zod Runtime Validation Schemas ---------- */

export const HealthCheckResponseSchema = z.object({
  status: z.enum(['ok', 'healthy', 'online']),
  service: z.string().optional(),
  version: z.string().optional(),
  timestamp: z.string().optional(),
});

export const TradeQuarterlyPointSchema = z.object({
  period: z.string(),
  reporterValueMusd: z.number().nonnegative(),
  mirrorValueMusd: z.number().nonnegative(),
  ciLowerMusd: z.number().nonnegative(),
  ciUpperMusd: z.number().nonnegative(),
});

export const TradeExplorerPayloadSchema = z.object({
  generatedAt: z.string(),
  source: z.string(),
  commodities: z.array(
    z.object({
      hsCode: z.enum(['854231', '283691', '850760']),
      hsLabel: z.string(),
      unitNote: z.string(),
      reporters: z.array(
        z.object({
          reporterIso: z.string(),
          reporterName: z.string(),
          partners: z.array(
            z.object({
              partnerIso: z.string(),
              partnerName: z.string(),
              region: z.string(),
              points: z.array(TradeQuarterlyPointSchema),
            }),
          ),
        }),
      ),
    }),
  ),
});

export const NetworkShockPayloadSchema = z.object({
  generatedAt: z.string(),
  networkName: z.string(),
  nodes: z.array(
    z.object({
      id: z.string(),
      iso3: z.string(),
      label: z.string(),
      clusterRole: z.string(),
      region: z.enum([
        'East Asia',
        'Europe',
        'North America',
        'Southeast Asia',
        'South America & Oceania',
      ]),
      baselineExportMusd: z.number().positive(),
      domesticBufferShare: z.number().min(0).max(1),
    }),
  ),
  edges: z.array(
    z.object({
      source: z.string(),
      target: z.string(),
      volumeMusd: z.number().positive(),
      commodityGroup: z.enum([
        'AI Chips & Compute',
        'Battery-Critical Minerals',
        'Industrial Intermediates',
      ]),
      substitutability: z.number().min(0).max(1),
    }),
  ),
});

export const HsClassifierPayloadSchema = z.object({
  generatedAt: z.string(),
  modelVersion: z.string(),
  presets: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      description: z.string(),
      suggestedUnitPriceUsd: z.number().positive(),
      defaultIncoterm: z.enum(['FOB', 'CIF']),
      expectedTopHs: z.string(),
    }),
  ),
  catalog: z.array(
    z.object({
      hsCode: z.string(),
      hs6: z.string(),
      title: z.string(),
      chapterNote: z.string(),
      mfnTariffPct: z.number().nonnegative(),
      keywords: z.array(z.string()),
      baseLogit: z.number(),
      referenceUnit: z.string(),
      historicalPrices: z.array(
        z.object({
          id: z.string(),
          partnerIso: z.string(),
          partnerName: z.string(),
          incoterm: z.enum(['FOB', 'CIF']),
          period: z.string(),
          unitPriceUsd: z.number().positive(),
          quantityUnits: z.number().positive(),
        }),
      ),
    }),
  ),
});

export const TelemetryHealthPayloadSchema = z.object({
  checkedAt: z.string(),
  tunnelGateway: z.string(),
  services: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      engine: z.string(),
      endpointPath: z.string(),
      status: z.enum(['online', 'cached', 'degraded']),
      latencyMs: z.number().nullable(),
      uptimePct: z.number(),
    }),
  ),
});

/* ---------- Central Endpoint Contract Registry ---------- */

export const ENDPOINT_CONTRACTS: Record<
  'trade-explorer' | 'network-shock' | 'hs-classifier',
  EndpointContractSchema
> = {
  'trade-explorer': {
    method: 'POST',
    endpointPath: '/api/v1/trade/flow',
    upstreamService: 'UN Comex DuckDB Engine (BiUH Lab Node)',
    tunnelUrl: `${PUBLIC_TUNNEL_HOST}/api/v1/trade/flow`,
    healthPath: '/api/v1/health?service=comex-duckdb',
    fallbackJsonPath: '/fallback-data/trade-explorer.json',
    timeoutMs: 2400,
    requestExample: {
      hs_code: '854231',
      reporter_iso: 'CHN',
      partner_iso: 'ALL',
      include_mirror_discrepancy: true,
      frequency: 'quarterly',
      start_period: '2019-Q1',
      end_period: '2026-Q3',
    },
    responseSchemaSummary: {
      generatedAt: 'ISO-8601 UTC timestamp',
      source: 'United Nations Comtrade (Comex) Harmonized Bilateral Panel',
      'commodities[].hsCode': '"854231" | "283691" | "850760"',
      'commodities[].reporters[].partners[].points[]':
        '{ period, reporterValueMusd, mirrorValueMusd, ciLowerMusd, ciUpperMusd }',
    },
    curlSnippet: `curl -X POST "${PUBLIC_TUNNEL_HOST}/api/v1/trade/flow" \\
  -H "Content-Type: application/json" \\
  -d '{"hs_code":"854231","reporter_iso":"CHN","partner_iso":"ALL","include_mirror_discrepancy":true}'`,
  },
  'network-shock': {
    method: 'POST',
    endpointPath: '/api/v1/network/shock',
    upstreamService: 'NetworkX Supply Chain & Chokepoint Solver',
    tunnelUrl: `${PUBLIC_TUNNEL_HOST}/api/v1/network/shock`,
    healthPath: '/api/v1/health?service=network-shock',
    fallbackJsonPath: '/fallback-data/network-shock.json',
    timeoutMs: 2400,
    requestExample: {
      shock_node_id: 'TWN',
      export_drop_pct: 60,
      commodity_layer: 'AI Chips & Compute',
      compute_betweenness: true,
      compute_hhi: true,
    },
    responseSchemaSummary: {
      generatedAt: 'ISO-8601 UTC timestamp',
      networkName: 'UN Comex Global Compute, Critical Minerals & Supply Topology',
      'nodes[]': '{ id, iso3, label, clusterRole, region, baselineExportMusd, domesticBufferShare }',
      'edges[]': '{ source, target, volumeMusd, commodityGroup, substitutability }',
    },
    curlSnippet: `curl -X POST "${PUBLIC_TUNNEL_HOST}/api/v1/network/shock" \\
  -H "Content-Type: application/json" \\
  -d '{"shock_node_id":"TWN","export_drop_pct":60,"commodity_layer":"AI Chips & Compute"}'`,
  },
  'hs-classifier': {
    method: 'POST',
    endpointPath: '/api/v1/hs/classify',
    upstreamService: 'Neural Embedding + Ollama HS8 Classifier',
    tunnelUrl: `${PUBLIC_TUNNEL_HOST}/api/v1/hs/classify`,
    healthPath: '/api/v1/health?service=hs-ollama',
    fallbackJsonPath: '/fallback-data/hs-classifier.json',
    timeoutMs: 2800,
    requestExample: {
      description: 'High-bandwidth AI accelerator processor module with HBM3e memory',
      declared_unit_price_usd: 1450,
      incoterm: 'CIF',
      top_k: 5,
    },
    responseSchemaSummary: {
      generatedAt: 'ISO-8601 UTC timestamp',
      modelVersion: 'biuh-nexus-comex-hs8-v1.5',
      'catalog[]': '{ hsCode, hs6, title, mfnTariffPct, keywords[], historicalPrices[] }',
      'historicalPrices[]': '{ partnerIso, partnerName, incoterm, period, unitPriceUsd, quantityUnits }',
    },
    curlSnippet: `curl -X POST "${PUBLIC_TUNNEL_HOST}/api/v1/hs/classify" \\
  -H "Content-Type: application/json" \\
  -d '{"description":"High-bandwidth AI accelerator processor module","declared_unit_price_usd":1450,"incoterm":"CIF"}'`,
  },
};

export function buildProxyUrl(upstreamPath: string): string {
  const encoded = encodeURIComponent(upstreamPath);
  return `${PROXY_BASE_URL}?path=${encoded}`;
}
