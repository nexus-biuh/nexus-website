import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { ResponsiveChartWrapper } from '../../components/d3/ResponsiveChartWrapper';
import {
  PartnerShareBarChart,
  TradeLineChart,
  type PartnerShareDatum,
} from '../../components/d3/TradeLineChart';
import { ENDPOINT_CONTRACTS, TradeExplorerPayloadSchema } from '../../config/endpoints';
import { LAB_APPS } from '../../data/labApps';
import { useLabEndpoint } from '../../hooks/useLabEndpoint';
import type { EndpointMode, TradeQuarterlyPoint } from '../../types';
import { WorkbenchHeaderBar } from './WorkbenchHeaderBar';

interface TradeExplorerWorkspaceProps {
  externalMode?: EndpointMode;
  onExternalModeChange?: (mode: EndpointMode) => void;
}

export function TradeExplorerWorkspace({
  externalMode,
  onExternalModeChange,
}: TradeExplorerWorkspaceProps) {
  const appMeta = LAB_APPS.find((a) => a.slug === 'trade-explorer')!;

  const [hsCode, setHsCode] = useState<'854231' | '283691' | '850760'>('854231');
  const [reporterIso, setReporterIso] = useState<string>('CHN');
  const [partnerFilter, setPartnerFilter] = useState<string>('ALL');
  const [showMirrorDiscrepancy, setShowMirrorDiscrepancy] = useState<boolean>(true);
  const [brushIndices, setBrushIndices] = useState<[number, number]>([0, 30]);

  const endpoint = useLabEndpoint({
    contract: ENDPOINT_CONTRACTS['trade-explorer'],
    schema: TradeExplorerPayloadSchema,
    initialMode: externalMode ?? 'live',
    requestPayload: {
      hs_code: hsCode,
      reporter_iso: reporterIso,
      partner_iso: partnerFilter,
      include_mirror_discrepancy: showMirrorDiscrepancy,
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

  const activeCommodity = useMemo(() => {
    return endpoint.data?.commodities.find((c) => c.hsCode === hsCode) ?? endpoint.data?.commodities[0];
  }, [endpoint.data, hsCode]);

  const activeReporter = useMemo(() => {
    if (!activeCommodity) return undefined;
    return (
      activeCommodity.reporters.find((r) => r.reporterIso === reporterIso) ??
      activeCommodity.reporters[0]
    );
  }, [activeCommodity, reporterIso]);

  // Reset partner filter if reporter changes and selected partner isn't in the list
  useEffect(() => {
    if (!activeReporter) return;
    if (
      partnerFilter !== 'ALL' &&
      !activeReporter.partners.some((p) => p.partnerIso === partnerFilter)
    ) {
      setPartnerFilter('ALL');
    }
  }, [activeReporter, partnerFilter]);

  // Aggregate or isolate quarterly series
  const activeSeries: TradeQuarterlyPoint[] = useMemo(() => {
    if (!activeReporter || activeReporter.partners.length === 0) return [];
    const targetPartners =
      partnerFilter === 'ALL'
        ? activeReporter.partners
        : activeReporter.partners.filter((p) => p.partnerIso === partnerFilter);

    const basePeriods = activeReporter.partners[0].points.map((pt) => pt.period);
    return basePeriods.map((period, idx) => {
      let repSum = 0;
      let mirSum = 0;
      let ciLowSum = 0;
      let ciHighSum = 0;
      for (const partner of targetPartners) {
        const pt = partner.points[idx];
        if (pt) {
          repSum += pt.reporterValueMusd;
          mirSum += pt.mirrorValueMusd;
          ciLowSum += pt.ciLowerMusd;
          ciHighSum += pt.ciUpperMusd;
        }
      }
      return {
        period,
        reporterValueMusd: Math.round(repSum * 10) / 10,
        mirrorValueMusd: Math.round(mirSum * 10) / 10,
        ciLowerMusd: Math.round(ciLowSum * 10) / 10,
        ciUpperMusd: Math.round(ciHighSum * 10) / 10,
      };
    });
  }, [activeReporter, partnerFilter]);

  useEffect(() => {
    if (activeSeries.length > 0) {
      setBrushIndices((prev) => {
        const maxIdx = activeSeries.length - 1;
        if (prev[1] > maxIdx || prev[1] - prev[0] < 1) {
          return [0, maxIdx];
        }
        return prev;
      });
    }
  }, [activeSeries.length]);

  // Compute Top-8 Partner Shares synchronized to the active D3 brush window
  const partnerShares: PartnerShareDatum[] = useMemo(() => {
    if (!activeReporter) return [];
    const [i0, i1] = brushIndices;
    const rawTotals = activeReporter.partners.map((p) => {
      const slice = p.points.slice(i0, i1 + 1);
      const reporterTotalMusd = slice.reduce((acc, d) => acc + d.reporterValueMusd, 0);
      const mirrorTotalMusd = slice.reduce((acc, d) => acc + d.mirrorValueMusd, 0);
      const discrepancyPct =
        ((mirrorTotalMusd - reporterTotalMusd) / Math.max(1e-6, reporterTotalMusd)) * 100;
      return {
        partnerIso: p.partnerIso,
        partnerName: p.partnerName,
        region: p.region,
        reporterTotalMusd,
        mirrorTotalMusd,
        discrepancyPct,
      };
    });

    const grandTotal = Math.max(
      1e-6,
      rawTotals.reduce((acc, item) => acc + item.reporterTotalMusd, 0),
    );

    return rawTotals
      .map((item) => ({
        ...item,
        sharePct: (item.reporterTotalMusd / grandTotal) * 100,
      }))
      .sort((a, b) => b.sharePct - a.sharePct);
  }, [activeReporter, brushIndices]);

  // Brushed KPI Metrics
  const kpiStats = useMemo(() => {
    const visible = activeSeries.slice(brushIndices[0], brushIndices[1] + 1);
    if (visible.length === 0) {
      return { totalCifB: 0, meanWedgePct: 0, periodSpan: '—', growthPct: 0 };
    }
    const totalRep = visible.reduce((acc, d) => acc + d.reporterValueMusd, 0);
    const totalMir = visible.reduce((acc, d) => acc + d.mirrorValueMusd, 0);
    const meanWedgePct = ((totalMir - totalRep) / Math.max(1e-6, totalRep)) * 100;
    const first = visible[0].reporterValueMusd;
    const last = visible[visible.length - 1].reporterValueMusd;
    const growthPct = ((last - first) / Math.max(1e-6, first)) * 100;
    return {
      totalCifB: totalRep / 1000,
      meanWedgePct,
      periodSpan: `${visible[0].period} → ${visible[visible.length - 1].period}`,
      growthPct,
    };
  }, [activeSeries, brushIndices]);

  const isBrushedSubset =
    activeSeries.length > 0 &&
    (brushIndices[0] > 0 || brushIndices[1] < activeSeries.length - 1);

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

      {/* Interactive Parameter Control Bar */}
      <div className="grid gap-3 rounded-xl border border-rule bg-paper-elevated p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="hs-select"
            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
          >
            UN Comex HS6 Heading
          </label>
          <select
            id="hs-select"
            value={hsCode}
            onChange={(e) => setHsCode(e.target.value as '854231' | '283691' | '850760')}
            className="mt-1.5 w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink focus:border-accent focus:outline-none"
          >
            <option value="854231">854231 — AI Processors &amp; Controllers</option>
            <option value="283691">283691 — Lithium Carbonates (Critical Minerals)</option>
            <option value="850760">850760 — Li-Ion Battery Packs</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="reporter-select"
            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
          >
            Declaring Economy (Reporter)
          </label>
          <select
            id="reporter-select"
            value={reporterIso}
            onChange={(e) => setReporterIso(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink focus:border-accent focus:outline-none"
          >
            <option value="CHN">China (CHN)</option>
            <option value="USA">United States (USA)</option>
            <option value="DEU">Germany (DEU)</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="partner-select"
            className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
          >
            Partner Economy Filter
          </label>
          <select
            id="partner-select"
            value={partnerFilter}
            onChange={(e) => setPartnerFilter(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink focus:border-accent focus:outline-none"
          >
            <option value="ALL">All Top-8 Partners (Aggregated)</option>
            {activeReporter?.partners.map((p) => (
              <option key={p.partnerIso} value={p.partnerIso}>
                {p.partnerName} ({p.partnerIso})
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col justify-between">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Mirror Valuation Audit
          </span>
          <label className="mt-1.5 flex cursor-pointer items-center justify-between rounded-lg border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink">
            <span>Show Mirror-Trade Discrepancy</span>
            <input
              type="checkbox"
              checked={showMirrorDiscrepancy}
              onChange={(e) => setShowMirrorDiscrepancy(e.target.checked)}
              className="h-4 w-4 rounded border-rule text-blue-600 focus:ring-blue-500"
            />
          </label>
        </div>
      </div>

      {/* Brushed Window KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-rule bg-paper-elevated px-4 py-3">
          <p className="font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
            Active Brush Horizon
          </p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="font-mono text-sm font-semibold text-ink">{kpiStats.periodSpan}</p>
            {isBrushedSubset && (
              <button
                type="button"
                onClick={() => setBrushIndices([0, Math.max(1, activeSeries.length - 1)])}
                className="inline-flex items-center gap-1 rounded border border-rule bg-paper-subtle px-1.5 py-0.5 font-mono text-[10px] text-accent hover:border-accent"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-rule bg-paper-elevated px-4 py-3">
          <p className="font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
            Cumulative Reporter CIF
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-ink">
            ${kpiStats.totalCifB.toFixed(2)}B
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-paper-elevated px-4 py-3">
          <p className="font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
            Net Mirror-Trade Wedge
          </p>
          <p
            className={`mt-1 font-mono text-lg font-bold ${
              Math.abs(kpiStats.meanWedgePct) > 8
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {kpiStats.meanWedgePct >= 0 ? '+' : ''}
            {kpiStats.meanWedgePct.toFixed(2)}%
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-paper-elevated px-4 py-3">
          <p className="font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
            Window Trajectory Δ
          </p>
          <p
            className={`mt-1 font-mono text-lg font-bold ${
              kpiStats.growthPct >= 0
                ? 'text-blue-600 dark:text-blue-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {kpiStats.growthPct >= 0 ? '+' : ''}
            {kpiStats.growthPct.toFixed(1)}%
          </p>
        </div>
      </div>

      {/* Synchronized D3 Charts */}
      {endpoint.loading && !endpoint.data ? (
        <div className="flex h-80 items-center justify-center rounded-xl border border-rule bg-paper-elevated font-mono text-xs text-ink-muted">
          Loading harmonized bilateral trade tensor…
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <ResponsiveChartWrapper
              title={`${activeCommodity?.hsLabel ?? hsCode} (${reporterIso} ← ${partnerFilter === 'ALL' ? 'Top-8 Partners' : partnerFilter})`}
              subtitle="Quarterly importer-declared CIF series, 95% gravity valuation interval, and partner FOB mirror declarations"
              minHeight={400}
              legend={
                <>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink">
                    <span className="h-2.5 w-2.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                    Reporter CIF
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-muted">
                    <span className="h-2.5 w-4 rounded-xs bg-blue-500/25" />
                    95% CI
                  </span>
                  {showMirrorDiscrepancy && (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-amber-700 dark:text-amber-300">
                      <span className="h-0.5 w-4 border-t-2 border-dashed border-amber-500" />
                      Partner Mirror FOB
                    </span>
                  )}
                </>
              }
              footerNote="Source: Nexus Harmonized UN Comtrade HS2022 Panel. Drag handles on the lower context track to zoom any regime."
            >
              {(w) => (
                <TradeLineChart
                  width={w}
                  series={activeSeries}
                  showMirrorDiscrepancy={showMirrorDiscrepancy}
                  brushIndices={brushIndices}
                  onBrushChange={setBrushIndices}
                />
              )}
            </ResponsiveChartWrapper>
          </div>

          <div className="lg:col-span-4">
            <ResponsiveChartWrapper
              title="Top-8 Partner Shares"
              subtitle={`Synchronized to ${kpiStats.periodSpan}`}
              minHeight={350}
              footerNote="Click any horizontal partner bar to isolate or reset bilateral flow."
            >
              {(w) => (
                <PartnerShareBarChart
                  width={w}
                  partners={partnerShares}
                  selectedPartnerIso={partnerFilter}
                  onSelectPartner={setPartnerFilter}
                />
              )}
            </ResponsiveChartWrapper>
          </div>
        </div>
      )}
    </div>
  );
}

