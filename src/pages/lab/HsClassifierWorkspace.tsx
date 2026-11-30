import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import {
  computeBoxPlotSummary,
  HsProbabilityChart,
  PriceDistributionPlot,
} from '../../components/d3/PriceDistributionPlot';
import { ResponsiveChartWrapper } from '../../components/d3/ResponsiveChartWrapper';
import { ENDPOINT_CONTRACTS, HsClassifierPayloadSchema } from '../../config/endpoints';
import { LAB_APPS } from '../../data/labApps';
import { useLabEndpoint } from '../../hooks/useLabEndpoint';
import type { EndpointMode, HsCandidateRecord, RankedHsPrediction } from '../../types';
import { WorkbenchHeaderBar } from './WorkbenchHeaderBar';

function rankHsCatalog(description: string, catalog: HsCandidateRecord[]): RankedHsPrediction[] {
  const normalized = description.toLowerCase();
  const tokens = normalized
    .replace(/[^a-z0-9-\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  const scored = catalog.map((entry) => {
    const matchedTerms: string[] = [];
    let score = entry.baseLogit;

    for (const kw of entry.keywords) {
      const kwLower = kw.toLowerCase();
      if (normalized.includes(kwLower)) {
        matchedTerms.push(kw);
        score += kwLower.length >= 7 ? 1.55 : 1.15;
      } else if (tokens.some((tok) => kwLower.startsWith(tok) || tok.startsWith(kwLower))) {
        matchedTerms.push(kw);
        score += 0.65;
      }
    }

    // Domain boost for chapter-specific cue phrases
    if (entry.hs6.startsWith('8542') && /(ai|neural|gpu|processor|accelerator|hbm|interconnect|compute|soc)/.test(normalized)) {
      score += 0.95;
    }
    if ((entry.hs6.startsWith('2836') || entry.hs6.startsWith('2825') || entry.hs6.startsWith('2842')) && /(lithium|carbonate|battery-grade|cathode|precursor|ev|purity|nickel)/.test(normalized)) {
      score += 0.95;
    }
    if ((entry.hs6.startsWith('9030') || entry.hs6.startsWith('8486') || entry.hs6.startsWith('9027')) && /(wafer|semiconductor|metrology|inspection|spectrometer|optical|lithography)/.test(normalized)) {
      score += 0.92;
    }

    return { entry, logit: score, matchedTerms };
  });

  // Temperature-calibrated Softmax over top candidates
  const maxLogit = Math.max(...scored.map((s) => s.logit));
  const temperature = 1.45;
  const expScores = scored.map((s) => ({
    ...s,
    expVal: Math.exp((s.logit - maxLogit) / temperature),
  }));
  const denom = Math.max(
    1e-9,
    expScores.reduce((acc, s) => acc + s.expVal, 0),
  );

  return expScores
    .map((s) => ({
      hsCode: s.entry.hsCode,
      hs6: s.entry.hs6,
      title: s.entry.title,
      chapterNote: s.entry.chapterNote,
      mfnTariffPct: s.entry.mfnTariffPct,
      probability: s.expVal / denom,
      matchedTerms: s.matchedTerms,
      referenceUnit: s.entry.referenceUnit,
      historicalPrices: s.entry.historicalPrices,
    }))
    .sort((a, b) => b.probability - a.probability)
    .slice(0, 5);
}

interface HsClassifierWorkspaceProps {
  externalMode?: EndpointMode;
  onExternalModeChange?: (mode: EndpointMode) => void;
}

export function HsClassifierWorkspace({
  externalMode,
  onExternalModeChange,
}: HsClassifierWorkspaceProps) {
  const appMeta = LAB_APPS.find((a) => a.slug === 'hs-classifier')!;

  const [draftDescription, setDraftDescription] = useState<string>(
    'Data-center AI neural network accelerator processor module with high-bandwidth HBM3 memory interconnect',
  );
  const [submittedDescription, setSubmittedDescription] = useState<string>(draftDescription);
  const [unitPriceInput, setUnitPriceInput] = useState<string>('1450');
  const [incoterm, setIncoterm] = useState<'FOB' | 'CIF'>('CIF');
  const [selectedHsCode, setSelectedHsCode] = useState<string>('8542.31.00');

  const numericPrice = Math.max(1, Number.parseFloat(unitPriceInput) || 1);

  const endpoint = useLabEndpoint({
    contract: ENDPOINT_CONTRACTS['hs-classifier'],
    schema: HsClassifierPayloadSchema,
    initialMode: externalMode ?? 'live',
    requestPayload: {
      description: submittedDescription,
      declared_unit_price_usd: numericPrice,
      incoterm,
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

  const topPredictions = useMemo(() => {
    if (!endpoint.data) return [];
    return rankHsCatalog(submittedDescription, endpoint.data.catalog);
  }, [endpoint.data, submittedDescription]);

  useEffect(() => {
    if (topPredictions.length > 0) {
      setSelectedHsCode(topPredictions[0].hsCode);
    }
  }, [topPredictions]);

  const activePrediction = useMemo(() => {
    return (
      topPredictions.find((p) => p.hsCode === selectedHsCode) ?? topPredictions[0] ?? null
    );
  }, [selectedHsCode, topPredictions]);

  const auditSummary = useMemo(() => {
    if (!activePrediction) return null;
    return computeBoxPlotSummary(activePrediction.historicalPrices, numericPrice);
  }, [activePrediction, numericPrice]);

  const handleApplyPreset = (presetId: string) => {
    const preset = endpoint.data?.presets.find((p) => p.id === presetId);
    if (!preset) return;
    setDraftDescription(preset.description);
    setSubmittedDescription(preset.description);
    setUnitPriceInput(String(preset.suggestedUnitPriceUsd));
    setIncoterm(preset.defaultIncoterm);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedDescription(draftDescription.trim() || submittedDescription);
    if (endpoint.mode === 'live') {
      endpoint.refresh();
    }
  };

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

      {/* Commercial Invoice Description & Valuation Form */}
      <form
        onSubmit={handleSubmitForm}
        className="rounded-xl border border-rule bg-paper-elevated p-4 shadow-editorial sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="invoice-desc"
            className="font-mono text-xs font-semibold uppercase tracking-wider text-ink"
          >
            Commercial Invoice / Customs Good Description
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] text-ink-faint">Sample Presets:</span>
            {endpoint.data?.presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleApplyPreset(preset.id)}
                className="rounded-md border border-rule bg-paper-subtle px-2.5 py-1 text-xs font-medium text-ink transition hover:border-accent hover:text-accent"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <textarea
          id="invoice-desc"
          rows={2}
          value={draftDescription}
          onChange={(e) => setDraftDescription(e.target.value)}
          placeholder="Enter commercial invoice description (e.g., Portable multiparameter patient monitor with ECG and SpO2)..."
          className="mt-2.5 w-full rounded-lg border border-rule bg-paper p-3 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
        />

        <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <div>
            <label
              htmlFor="unit-price-input"
              className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Declared Unit Price (USD)
            </label>
            <input
              id="unit-price-input"
              type="number"
              min={1}
              step="any"
              value={unitPriceInput}
              onChange={(e) => setUnitPriceInput(e.target.value)}
              className="mt-1 w-full rounded-lg border border-rule bg-paper px-3 py-2 font-mono text-sm font-semibold text-ink focus:border-accent focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="incoterm-select"
              className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
            >
              Valuation Basis (Incoterm)
            </label>
            <select
              id="incoterm-select"
              value={incoterm}
              onChange={(e) => setIncoterm(e.target.value as 'FOB' | 'CIF')}
              className="mt-1 w-full rounded-lg border border-rule bg-paper px-3 py-2 font-mono text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="FOB">FOB (Free on Board)</option>
              <option value="CIF">CIF (Cost, Insurance &amp; Freight)</option>
            </select>
          </div>

          <div className="flex items-end sm:col-span-1 lg:col-span-2">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
            >
              <Sparkles className="h-4 w-4" />
              Classify Nomenclature &amp; Audit Valuation
            </button>
          </div>
        </div>
      </form>

      {/* Audit Verdict Banner */}
      {activePrediction && auditSummary && (
        <div
          className={`flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center ${
            auditSummary.anomalyLevel === 'HIGH_ANOMALY'
              ? 'border-red-500/40 bg-red-500/10'
              : auditSummary.anomalyLevel === 'MODERATE'
                ? 'border-amber-500/40 bg-amber-500/10'
                : 'border-emerald-500/35 bg-emerald-500/10'
          }`}
        >
          <div className="flex items-start gap-3">
            {auditSummary.anomalyLevel === 'HIGH_ANOMALY' ? (
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
                  {auditSummary.anomalyLevel === 'HIGH_ANOMALY'
                    ? `HIGH AUDIT RISK · ${auditSummary.direction}-INVOICING ANOMALY OUTSIDE 1.5×IQR FENCE`
                    : auditSummary.anomalyLevel === 'MODERATE'
                      ? `MODERATE DEVIATION · OUTSIDE INTERQUARTILE BOX (${auditSummary.direction} MEDIAN)`
                      : 'VALUATION NORMAL · WITHIN HISTORICAL PARTNER INTERQUARTILE RANGE'}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-muted">
                Auditing against <strong>HS {activePrediction.hsCode}</strong> — {activePrediction.title}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-4 font-mono text-xs">
            <div>
              <span className="block text-[10px] text-ink-faint">HIST. MEDIAN</span>
              <strong className="text-ink">${auditSummary.median.toLocaleString()}</strong>
            </div>
            <div>
              <span className="block text-[10px] text-ink-faint">TUKEY FENCES</span>
              <strong className="text-ink">
                [${Math.round(auditSummary.lowerFence).toLocaleString()}, $
                {Math.round(auditSummary.upperFence).toLocaleString()}]
              </strong>
            </div>
            <div>
              <span className="block text-[10px] text-ink-faint">MFN TARIFF</span>
              <strong className="text-ink">{activePrediction.mfnTariffPct.toFixed(1)}%</strong>
            </div>
          </div>
        </div>
      )}

      {/* Dual D3 Charts: Ranked HS8 Softmax Bar Chart + Box-and-Jitter Price Plot */}
      {activePrediction && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ResponsiveChartWrapper
              title="Top-5 Predicted WCO HS8 Candidates"
              subtitle="Calibrated softmax probability ranking (click bar to switch price audit)"
              minHeight={280}
              footerNote={`Model: ${endpoint.data?.modelVersion ?? 'nexus-hs8-v1.4'}`}
            >
              {(w) => (
                <div>
                  <HsProbabilityChart
                    width={w}
                    predictions={topPredictions}
                    selectedHsCode={activePrediction.hsCode}
                    onSelectHsCode={setSelectedHsCode}
                  />
                  <div className="mt-3 rounded-lg border border-rule bg-paper-subtle/70 p-3 text-xs">
                    <div className="flex items-center justify-between font-mono text-[11px] font-semibold text-ink">
                      <span>Selected: HS {activePrediction.hsCode}</span>
                      <span>Conf: {(activePrediction.probability * 100).toFixed(1)}%</span>
                    </div>
                    <p className="mt-1 text-ink-muted">{activePrediction.chapterNote}</p>
                    {activePrediction.matchedTerms.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {activePrediction.matchedTerms.map((term) => (
                          <span
                            key={term}
                            className="rounded border border-blue-500/25 bg-blue-500/10 px-1.5 py-0.5 font-mono text-[10px] text-blue-700 dark:text-blue-300"
                          >
                            {term}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </ResponsiveChartWrapper>
          </div>

          <div className="lg:col-span-7">
            <ResponsiveChartWrapper
              title={`Unit-Price Distribution & Outlier Audit (HS ${activePrediction.hsCode})`}
              subtitle="Tukey [Q1, Median, Q3] box, 1.5×IQR whiskers, and historical partner customs declarations"
              minHeight={310}
              legend={
                <>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-muted">
                    <span className="h-2.5 w-3.5 rounded-xs border border-blue-500 bg-blue-500/20" />
                    IQR [Q1–Q3]
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-ink-muted">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                    &gt;1.5×IQR Outlier
                  </span>
                </>
              }
              footerNote="Hover any jittered shipment observation to inspect partner origin, Incoterm, and lot size. Try entering $450 or $4,900 to test anomaly flags."
            >
              {(w) => (
                <PriceDistributionPlot
                  width={w}
                  observations={activePrediction.historicalPrices}
                  enteredPriceUsd={numericPrice}
                  referenceUnit={activePrediction.referenceUnit}
                />
              )}
            </ResponsiveChartWrapper>
          </div>
        </div>
      )}
    </div>
  );
}

