import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { ForceNetworkGraph } from '../../components/d3/ForceNetworkGraph';
import { ResponsiveChartWrapper } from '../../components/d3/ResponsiveChartWrapper';
import { MathRenderer } from '../../components/ui/MathRenderer';
import { ENDPOINT_CONTRACTS, NetworkShockPayloadSchema } from '../../config/endpoints';
import { LAB_APPS } from '../../data/labApps';
import { useLabEndpoint } from '../../hooks/useLabEndpoint';
import type { ComputedNodeMetrics, EndpointMode, SupplyEdge, SupplyNode } from '../../types';
import { WorkbenchHeaderBar } from './WorkbenchHeaderBar';

/**
 * Brandes' unweighted topological shortest-path Betweenness Centrality on directed graph
 * normalized to [0, 1] over (N-1)(N-2).
 */
function computeBetweennessCentrality(
  nodes: SupplyNode[],
  edges: SupplyEdge[],
): Map<string, number> {
  const ids = nodes.map((n) => n.id);
  const cb = new Map<string, number>(ids.map((id) => [id, 0]));
  const adj = new Map<string, string[]>(ids.map((id) => [id, []]));

  for (const e of edges) {
    adj.get(e.source)?.push(e.target);
    // Include weaker reverse trade interdependence for undirected corridor bridging
    adj.get(e.target)?.push(e.source);
  }

  for (const s of ids) {
    const stack: string[] = [];
    const pred = new Map<string, string[]>(ids.map((id) => [id, []]));
    const sigma = new Map<string, number>(ids.map((id) => [id, 0]));
    const dist = new Map<string, number>(ids.map((id) => [id, -1]));

    sigma.set(s, 1);
    dist.set(s, 0);
    const queue: string[] = [s];

    while (queue.length > 0) {
      const v = queue.shift()!;
      stack.push(v);
      const dv = dist.get(v)!;
      for (const w of adj.get(v) ?? []) {
        if (dist.get(w)! < 0) {
          queue.push(w);
          dist.set(w, dv + 1);
        }
        if (dist.get(w) === dv + 1) {
          sigma.set(w, (sigma.get(w) ?? 0) + (sigma.get(v) ?? 0));
          pred.get(w)!.push(v);
        }
      }
    }

    const delta = new Map<string, number>(ids.map((id) => [id, 0]));
    while (stack.length > 0) {
      const w = stack.pop()!;
      for (const v of pred.get(w) ?? []) {
        const coeff = ((sigma.get(v) ?? 1) / Math.max(1, sigma.get(w) ?? 1)) * (1 + (delta.get(w) ?? 0));
        delta.set(v, (delta.get(v) ?? 0) + coeff);
      }
      if (w !== s) {
        cb.set(w, (cb.get(w) ?? 0) + (delta.get(w) ?? 0));
      }
    }
  }

  const norm = Math.max(1, (ids.length - 1) * (ids.length - 2));
  ids.forEach((id) => cb.set(id, (cb.get(id) ?? 0) / norm));
  return cb;
}

interface NetworkShockWorkspaceProps {
  externalMode?: EndpointMode;
  onExternalModeChange?: (mode: EndpointMode) => void;
}

export function NetworkShockWorkspace({
  externalMode,
  onExternalModeChange,
}: NetworkShockWorkspaceProps) {
  const appMeta = LAB_APPS.find((a) => a.slug === 'network-shock')!;

  const [shockNodeId, setShockNodeId] = useState<string>('TWN');
  const [shockMagnitudePct, setShockMagnitudePct] = useState<number>(60);
  const [commodityFilter, setCommodityFilter] = useState<
    'ALL' | 'AI Chips & Compute' | 'Battery-Critical Minerals' | 'Industrial Intermediates'
  >('ALL');

  const endpoint = useLabEndpoint({
    contract: ENDPOINT_CONTRACTS['network-shock'],
    schema: NetworkShockPayloadSchema,
    initialMode: externalMode ?? 'live',
    requestPayload: {
      shock_node_id: shockNodeId,
      export_drop_pct: shockMagnitudePct,
      commodity_filter: commodityFilter,
    },
  });

  useEffect(() => {
    if (externalMode && externalMode !== endpoint.mode) {
      endpoint.setMode(externalMode);
    }
  }, [endpoint, externalMode]);

  const handleModeChange = (next: EndpointMode) => {
    endpoint.setMode(next);
    onExternalModeChange?.(next);
  };

  const filteredEdges = useMemo(() => {
    if (!endpoint.data) return [];
    return commodityFilter === 'ALL'
      ? endpoint.data.edges
      : endpoint.data.edges.filter((e) => e.commodityGroup === commodityFilter);
  }, [commodityFilter, endpoint.data]);

  // Multi-hop Shock Cascade + HHI + Downstream Vulnerability Solver
  const simulationResult = useMemo(() => {
    if (!endpoint.data) {
      return {
        nodeMetrics: [] as ComputedNodeMetrics[],
        baselineHhi: 0,
        postShockHhi: 0,
        disruptedTradeBillion: 0,
        systemicMultiplier: 1,
      };
    }

    const { nodes } = endpoint.data;
    const edges = filteredEdges.length > 0 ? filteredEdges : endpoint.data.edges;
    const centralityMap = computeBetweennessCentrality(nodes, edges);

    const inVolMap = new Map<string, number>(nodes.map((n) => [n.id, 0]));
    const outVolMap = new Map<string, number>(nodes.map((n) => [n.id, 0]));
    for (const e of edges) {
      outVolMap.set(e.source, (outVolMap.get(e.source) ?? 0) + e.volumeMusd);
      inVolMap.set(e.target, (inVolMap.get(e.target) ?? 0) + e.volumeMusd);
    }

    const dropFraction = shockMagnitudePct / 100;

    // 1st-hop direct input deficit
    const hop1Deficit = new Map<string, number>(nodes.map((n) => [n.id, 0]));
    let directDisruptedMusd = 0;

    for (const e of edges) {
      if (e.source === shockNodeId && dropFraction > 0) {
        const targetTotalIn = Math.max(1, inVolMap.get(e.target) ?? 1);
        const targetNode = nodes.find((n) => n.id === e.target);
        const bufferDamping = 1 - (targetNode?.domesticBufferShare ?? 0.2) * 0.55;
        const rigidity = 1 - e.substitutability;
        const effectiveLossMusd = e.volumeMusd * dropFraction * rigidity * bufferDamping;
        directDisruptedMusd += effectiveLossMusd;
        hop1Deficit.set(
          e.target,
          (hop1Deficit.get(e.target) ?? 0) + (effectiveLossMusd / targetTotalIn) * 100,
        );
      }
    }

    // 2nd-hop downstream cascade propagation
    const totalDeficit = new Map<string, number>(hop1Deficit);
    let cascadeDisruptedMusd = 0;

    for (const e of edges) {
      if (e.source !== shockNodeId && e.target !== shockNodeId) {
        const upstreamDeficitFrac = (hop1Deficit.get(e.source) ?? 0) / 100;
        if (upstreamDeficitFrac > 0.005) {
          const targetTotalIn = Math.max(1, inVolMap.get(e.target) ?? 1);
          const rigidity = 1 - e.substitutability;
          const hop2LossMusd = e.volumeMusd * upstreamDeficitFrac * rigidity * 0.58;
          cascadeDisruptedMusd += hop2LossMusd;
          totalDeficit.set(
            e.target,
            Math.min(85, (totalDeficit.get(e.target) ?? 0) + (hop2LossMusd / targetTotalIn) * 100),
          );
        }
      }
    }

    const nodeMetrics: ComputedNodeMetrics[] = nodes.map((n) => {
      const isOrigin = n.id === shockNodeId;
      const deficitPct = isOrigin ? shockMagnitudePct : totalDeficit.get(n.id) ?? 0;
      const postShockExportMusd = isOrigin
        ? n.baselineExportMusd * (1 - dropFraction)
        : n.baselineExportMusd * (1 - Math.min(0.75, (deficitPct / 100) * 0.65));

      const cb = centralityMap.get(n.id) ?? 0;
      const vulnerabilityScore = Math.min(
        100,
        deficitPct * 1.18 + cb * 52 + (1 - n.domesticBufferShare) * 14,
      );

      return {
        ...n,
        betweennessCentrality: cb,
        inDegreeVolumeMusd: inVolMap.get(n.id) ?? 0,
        outDegreeVolumeMusd: outVolMap.get(n.id) ?? 0,
        postShockExportMusd,
        supplyDeficitPct: deficitPct,
        vulnerabilityScore,
        isShockOrigin: isOrigin,
      };
    });

    // Global Export Herfindahl-Hirschman Index (0 - 10,000 scale)
    const baseTotalExp = Math.max(
      1,
      nodes.reduce((acc, n) => acc + n.baselineExportMusd, 0),
    );
    const baselineHhi = nodes.reduce((acc, n) => {
      const sharePct = (n.baselineExportMusd / baseTotalExp) * 100;
      return acc + sharePct * sharePct;
    }, 0);

    const postTotalExp = Math.max(
      1,
      nodeMetrics.reduce((acc, n) => acc + n.postShockExportMusd, 0),
    );
    const postShockHhi = nodeMetrics.reduce((acc, n) => {
      const sharePct = (n.postShockExportMusd / postTotalExp) * 100;
      return acc + sharePct * sharePct;
    }, 0);

    const totalDisruptedMusd = directDisruptedMusd + cascadeDisruptedMusd;
    const systemicMultiplier =
      directDisruptedMusd > 1 ? totalDisruptedMusd / directDisruptedMusd : 1.0;

    return {
      nodeMetrics,
      baselineHhi,
      postShockHhi,
      disruptedTradeBillion: totalDisruptedMusd / 1000,
      systemicMultiplier,
    };
  }, [endpoint.data, filteredEdges, shockMagnitudePct, shockNodeId]);

  const rankedDownstream = useMemo(() => {
    return simulationResult.nodeMetrics
      .filter((n) => !n.isShockOrigin)
      .sort((a, b) => b.supplyDeficitPct - a.supplyDeficitPct)
      .slice(0, 7);
  }, [simulationResult.nodeMetrics]);

  const handleReset = () => {
    setShockNodeId('TWN');
    setShockMagnitudePct(0);
    setCommodityFilter('ALL');
  };

  const hhiDelta = simulationResult.postShockHhi - simulationResult.baselineHhi;

  return (
    <div className="space-y-5">
      <WorkbenchHeaderBar
        app={appMeta}
        mode={endpoint.mode}
        onModeChange={handleModeChange}
        connectionState={endpoint.connectionState}
        latencyMs={endpoint.latencyMs}
        statusNote={endpoint.statusNote}
        onRefresh={endpoint.refresh}
      />

      {/* Shock Simulation Controls */}
      <div className="grid gap-4 rounded-xl border border-rule bg-paper-elevated p-4 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <label
            htmlFor="shock-origin-select"
            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
          >
            Exogenous Chokepoint Hub
          </label>
          <select
            id="shock-origin-select"
            value={shockNodeId}
            onChange={(e) => setShockNodeId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink focus:border-accent focus:outline-none"
          >
            {endpoint.data?.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.iso3} — {n.label}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-4">
          <div className="flex items-center justify-between">
            <label
              htmlFor="shock-slider"
              className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Export Capacity Shock Drop
            </label>
            <span className="rounded bg-red-500/10 px-2 py-0.5 font-mono text-xs font-bold text-red-600 dark:text-red-400">
              -{shockMagnitudePct}%
            </span>
          </div>
          <input
            id="shock-slider"
            type="range"
            min={0}
            max={100}
            step={5}
            value={shockMagnitudePct}
            onChange={(e) => setShockMagnitudePct(Number(e.target.value))}
            className="mt-2.5 h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-red-600 dark:bg-slate-700"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-ink-faint">
            <span>0% (Baseline)</span>
            <span>50% Severe</span>
            <span>100% Halt</span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end lg:col-span-4">
          <div className="flex-1">
            <label
              htmlFor="layer-select"
              className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Supply Layer Filter
            </label>
            <select
              id="layer-select"
              value={commodityFilter}
              onChange={(e) =>
                setCommodityFilter(
                  e.target.value as
                    | 'ALL'
                    | 'AI Chips & Compute'
                    | 'Battery-Critical Minerals'
                    | 'Industrial Intermediates',
                )
              }
              className="mt-1.5 w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink focus:border-accent focus:outline-none"
            >
              <option value="ALL">All Supply Chain Layers</option>
              <option value="AI Chips & Compute">AI Chips &amp; Compute (Export Controls)</option>
              <option value="Battery-Critical Minerals">Battery-Critical Minerals (Li / Ni / Co)</option>
              <option value="Industrial Intermediates">Industrial Intermediates (Disaster / Tariff)</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rule bg-paper-subtle px-3 py-2 font-mono text-xs font-medium text-ink transition hover:border-rule-strong"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Live HHI & Cascade Telemetry Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-rule bg-paper-elevated px-4 py-3">
          <p className="font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
            Post-Shock Network HHI
          </p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-mono text-lg font-bold text-ink">
              {Math.round(simulationResult.postShockHhi).toLocaleString()}
            </span>
            <span
              className={`font-mono text-xs ${
                hhiDelta > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              ({hhiDelta >= 0 ? '+' : ''}
              {Math.round(hhiDelta)} vs {Math.round(simulationResult.baselineHhi)})
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-rule bg-paper-elevated px-4 py-3">
          <p className="font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
            Disrupted Bilateral Trade
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-red-600 dark:text-red-400">
            ${simulationResult.disruptedTradeBillion.toFixed(2)}B
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-paper-elevated px-4 py-3">
          <p className="font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
            2-Hop Cascade Multiplier
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-ink">
            {simulationResult.systemicMultiplier.toFixed(2)}x
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-paper-elevated px-4 py-3">
          <p className="font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
            Origin Betweenness C_B(v)
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-blue-600 dark:text-blue-400">
            {(
              simulationResult.nodeMetrics.find((n) => n.id === shockNodeId)
                ?.betweennessCentrality ?? 0
            ).toFixed(3)}
          </p>
        </div>
      </div>

      {/* Main Force Graph + Downstream Vulnerability Panel */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ResponsiveChartWrapper
            title="Directed High-Tech Supply Topology (Sized by Betweenness Centrality)"
            subtitle="Edge width encodes bilateral volume ($M); dashed crimson edges trace active shock propagation"
            minHeight={470}
            legend={
              <>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-red-600 dark:text-red-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
                  Shock Origin
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-amber-600 dark:text-amber-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  Exposed Importer
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-blue-600 dark:text-blue-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                  Resilient / Unaffected
                </span>
              </>
            }
          >
            {(w) => (
              <ForceNetworkGraph
                width={w}
                nodes={simulationResult.nodeMetrics}
                edges={filteredEdges.length > 0 ? filteredEdges : endpoint.data?.edges ?? []}
                shockNodeId={shockNodeId}
                shockMagnitudePct={shockMagnitudePct}
                onSelectShockNode={setShockNodeId}
              />
            )}
          </ResponsiveChartWrapper>
        </div>

        <div className="lg:col-span-4">
          <div className="flex h-full flex-col justify-between rounded-xl border border-rule bg-paper-elevated p-4 shadow-editorial sm:p-5">
            <div>
              <div className="flex items-center justify-between border-b border-rule pb-3">
                <div>
                  <h3 className="font-serif text-base font-semibold text-ink">
                    Downstream Vulnerability Ranking
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Importers ranked by effective input deficit (%)
                  </p>
                </div>
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              </div>

              <div className="mt-4 space-y-3.5">
                {rankedDownstream.map((node, idx) => (
                  <div key={node.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => setShockNodeId(node.id)}
                        className="font-medium text-ink hover:text-accent"
                      >
                        <span className="mr-1.5 font-mono text-[11px] text-ink-faint">
                          #{idx + 1}
                        </span>
                        {node.iso3} · {node.label.split('(')[0].trim()}
                      </button>
                      <span className="font-mono text-[11.5px] font-semibold text-red-600 dark:text-red-400">
                        -{node.supplyDeficitPct.toFixed(1)}%
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-paper-subtle">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.max(3, node.supplyDeficitPct * 2.2))}%`,
                          backgroundColor:
                            node.supplyDeficitPct >= 14
                              ? '#dc2626'
                              : node.supplyDeficitPct >= 6
                                ? '#d97706'
                                : '#2563eb',
                        }}
                      />
                    </div>

                    <div className="flex justify-between font-mono text-[10px] text-ink-faint">
                      <span>Vuln Score: {node.vulnerabilityScore.toFixed(1)}/100</span>
                      <span>Dom. Buffer: {(node.domesticBufferShare * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 rounded-lg border border-rule bg-paper-subtle/70 p-3 text-xs text-ink-muted">
              <strong className="text-ink">Econometric Note:</strong> HHI is reported on the
              standard <MathRenderer latex="0\text{–}10{,}000" /> sum-of-squared-percentage-shares
              scale. Downstream loss dampens raw import exposure by short-run Armington
              substitutability <MathRenderer latex="(1 - \sigma_{ij})" /> and domestic buffer
              capacity.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

