import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { HistoricalPriceObservation, RankedHsPrediction } from '../../types';
import { useTheme } from '../../hooks/useTheme';

/* ---------- Top-5 Predicted HS6/HS8 Horizontal Probability Chart ---------- */

interface HsProbabilityChartProps {
  width: number;
  predictions: RankedHsPrediction[];
  selectedHsCode: string;
  onSelectHsCode: (hsCode: string) => void;
}

export function HsProbabilityChart({
  width,
  predictions,
  selectedHsCode,
  onSelectHsCode,
}: HsProbabilityChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const { theme } = useTheme();
  const onSelectRef = useRef(onSelectHsCode);
  onSelectRef.current = onSelectHsCode;

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || width < 220 || predictions.length === 0) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const isDark = theme === 'dark';
    const top5 = predictions.slice(0, 5);
    const height = 265;
    const margin = { top: 10, right: 64, bottom: 26, left: 104 };
    const innerW = Math.max(80, width - margin.left - margin.right);
    const innerH = height - margin.top - margin.bottom;

    const x = d3.scaleLinear().domain([0, 100]).range([0, innerW]);
    const y = d3
      .scaleBand<string>()
      .domain(top5.map((d) => d.hsCode))
      .range([0, innerH])
      .padding(0.32);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(5)
          .tickSize(-innerH)
          .tickFormat((v) => `${Number(v)}%`),
      )
      .call((sel) => sel.select('.domain').remove())
      .call((sel) =>
        sel
          .selectAll('line')
          .attr('stroke', isDark ? 'rgba(148,163,184,0.14)' : 'rgba(148,163,184,0.24)')
          .attr('stroke-dasharray', '3,3'),
      )
      .call((sel) =>
        sel
          .selectAll('text')
          .attr('fill', isDark ? '#94a3b8' : '#475569')
          .attr('font-family', 'JetBrains Mono, monospace')
          .attr('font-size', '10px'),
      );

    g.append('g')
      .call(d3.axisLeft(y))
      .call((sel) => sel.select('.domain').remove())
      .call((sel) => sel.selectAll('line').remove())
      .call((sel) =>
        sel
          .selectAll('text')
          .attr('fill', isDark ? '#f1f5f9' : '#0f172a')
          .attr('font-family', 'JetBrains Mono, monospace')
          .attr('font-size', '11.5px')
          .attr('font-weight', '600'),
      );

    // Background track bars
    g.selectAll('rect.prob-bg')
      .data(top5)
      .join('rect')
      .attr('class', 'prob-bg')
      .attr('x', 0)
      .attr('y', (d) => y(d.hsCode) ?? 0)
      .attr('width', innerW)
      .attr('height', y.bandwidth())
      .attr('rx', 5)
      .attr('fill', isDark ? 'rgba(30,41,59,0.65)' : 'rgba(241,245,249,0.9)')
      .style('cursor', 'pointer')
      .on('click', (_, d) => onSelectRef.current(d.hsCode));

    // Probability bars
    g.selectAll<SVGRectElement, RankedHsPrediction>('rect.prob-fill')
      .data(top5, (d) => d.hsCode)
      .join('rect')
      .attr('class', 'prob-fill')
      .attr('x', 0)
      .attr('y', (d) => y(d.hsCode) ?? 0)
      .attr('height', y.bandwidth())
      .attr('rx', 5)
      .style('cursor', 'pointer')
      .attr('fill', (d, idx) => {
        if (d.hsCode === selectedHsCode) {
          return isDark ? '#60a5fa' : '#1d4ed8';
        }
        return idx === 0
          ? isDark
            ? '#38bdf8'
            : '#0284c7'
          : isDark
            ? '#64748b'
            : '#94a3b8';
      })
      .on('click', (_, d) => onSelectRef.current(d.hsCode))
      .attr('width', 0)
      .transition()
      .duration(360)
      .attr('width', (d) => Math.max(4, x(d.probability * 100)));

    g.selectAll('text.prob-val')
      .data(top5)
      .join('text')
      .attr('class', 'prob-val')
      .attr('x', (d) => x(d.probability * 100) + 7)
      .attr('y', (d) => (y(d.hsCode) ?? 0) + y.bandwidth() / 2 + 4)
      .attr('fill', isDark ? '#e2e8f0' : '#1e293b')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '11px')
      .attr('font-weight', (d) => (d.hsCode === selectedHsCode ? '700' : '500'))
      .text((d) => `${(d.probability * 100).toFixed(1)}%`);

    return () => {
      svg.selectAll('*').remove();
    };
  }, [predictions, selectedHsCode, theme, width]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={265}
      className="block w-full"
      role="img"
      aria-label="Ranked horizontal bar chart of top 5 predicted HS8 tariff codes"
    />
  );
}

/* ---------- D3 Box-and-Jitter Historical Price Distribution Plot ---------- */

export interface BoxPlotSummary {
  q1: number;
  median: number;
  q3: number;
  iqr: number;
  lowerFence: number;
  upperFence: number;
  whiskerLow: number;
  whiskerHigh: number;
  anomalyLevel: 'NORMAL' | 'MODERATE' | 'HIGH_ANOMALY';
  direction: 'UNDER' | 'OVER' | 'WITHIN';
}

export function computeBoxPlotSummary(
  observations: HistoricalPriceObservation[],
  enteredPriceUsd: number,
): BoxPlotSummary {
  const sorted = observations.map((d) => d.unitPriceUsd).sort((a, b) => a - b);
  const q1 = d3.quantileSorted(sorted, 0.25) ?? 0;
  const median = d3.quantileSorted(sorted, 0.5) ?? 0;
  const q3 = d3.quantileSorted(sorted, 0.75) ?? 0;
  const iqr = Math.max(1e-6, q3 - q1);

  const lowerFence = Math.max(0, q1 - 1.5 * iqr);
  const upperFence = q3 + 1.5 * iqr;

  const whiskerLow = sorted.find((v) => v >= lowerFence) ?? sorted[0] ?? 0;
  const whiskerHigh = [...sorted].reverse().find((v) => v <= upperFence) ?? sorted[sorted.length - 1] ?? 0;

  let anomalyLevel: BoxPlotSummary['anomalyLevel'] = 'NORMAL';
  if (enteredPriceUsd < lowerFence || enteredPriceUsd > upperFence) {
    anomalyLevel = 'HIGH_ANOMALY';
  } else if (enteredPriceUsd < q1 || enteredPriceUsd > q3) {
    anomalyLevel = 'MODERATE';
  }

  const direction: BoxPlotSummary['direction'] =
    enteredPriceUsd < q1 ? 'UNDER' : enteredPriceUsd > q3 ? 'OVER' : 'WITHIN';

  return {
    q1,
    median,
    q3,
    iqr,
    lowerFence,
    upperFence,
    whiskerLow,
    whiskerHigh,
    anomalyLevel,
    direction,
  };
}

interface PriceDistributionPlotProps {
  width: number;
  observations: HistoricalPriceObservation[];
  enteredPriceUsd: number;
  referenceUnit: string;
}

export function PriceDistributionPlot({
  width,
  observations,
  enteredPriceUsd,
  referenceUnit,
}: PriceDistributionPlotProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const { theme } = useTheme();
  const [hoveredObs, setHoveredObs] = useState<{
    obs: HistoricalPriceObservation;
    xPx: number;
    yPx: number;
  } | null>(null);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || width < 220 || observations.length === 0) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();
    setHoveredObs(null);

    const isDark = theme === 'dark';
    const summary = computeBoxPlotSummary(observations, enteredPriceUsd);

    const height = 290;
    const margin = { top: 36, right: 28, bottom: 48, left: 28 };
    const innerW = Math.max(100, width - margin.left - margin.right);
    const innerH = height - margin.top - margin.bottom;

    const allValues = [...observations.map((d) => d.unitPriceUsd), enteredPriceUsd];
    const minVal = Math.max(0, (d3.min(allValues) ?? 0) * 0.82);
    const maxVal = (d3.max(allValues) ?? 100) * 1.12;

    const x = d3.scaleLinear().domain([minVal, maxVal]).nice().range([0, innerW]);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Vertical gridlines
    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(width < 480 ? 4 : 7)
          .tickSize(-innerH)
          .tickFormat((v) =>
            Number(v) >= 1000 ? `$${d3.format(',.0f')(Number(v))}` : `$${Number(v)}`,
          ),
      )
      .call((sel) => sel.select('.domain').attr('stroke', isDark ? '#334155' : '#cbd5e1'))
      .call((sel) =>
        sel
          .selectAll('line')
          .attr('stroke', isDark ? 'rgba(148,163,184,0.14)' : 'rgba(148,163,184,0.25)')
          .attr('stroke-dasharray', '3,3'),
      )
      .call((sel) =>
        sel
          .selectAll('text')
          .attr('fill', isDark ? '#94a3b8' : '#475569')
          .attr('font-family', 'JetBrains Mono, monospace')
          .attr('font-size', '10.5px'),
      );

    g.append('text')
      .attr('x', innerW / 2)
      .attr('y', innerH + 38)
      .attr('text-anchor', 'middle')
      .attr('fill', isDark ? '#94a3b8' : '#64748b')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '10.5px')
      .text(`Declared Customs Unit Valuation (${referenceUnit})`);

    const boxCenterY = innerH * 0.34;
    const boxHeight = 46;
    const jitterCenterY = innerH * 0.76;

    // Tukey Fence Acceptance Band [lowerFence, upperFence]
    const fenceX0 = x(Math.max(minVal, summary.lowerFence));
    const fenceX1 = x(Math.min(maxVal, summary.upperFence));
    g.append('rect')
      .attr('x', fenceX0)
      .attr('y', 4)
      .attr('width', Math.max(2, fenceX1 - fenceX0))
      .attr('height', innerH - 8)
      .attr('rx', 6)
      .attr('fill', isDark ? 'rgba(45, 212, 191, 0.06)' : 'rgba(13, 148, 136, 0.06)');

    // Whisker horizontal line
    g.append('line')
      .attr('x1', x(summary.whiskerLow))
      .attr('x2', x(summary.whiskerHigh))
      .attr('y1', boxCenterY)
      .attr('y2', boxCenterY)
      .attr('stroke', isDark ? '#94a3b8' : '#475569')
      .attr('stroke-width', 1.8);

    // Whisker end caps
    [summary.whiskerLow, summary.whiskerHigh].forEach((wv) => {
      g.append('line')
        .attr('x1', x(wv))
        .attr('x2', x(wv))
        .attr('y1', boxCenterY - boxHeight * 0.32)
        .attr('y2', boxCenterY + boxHeight * 0.32)
        .attr('stroke', isDark ? '#94a3b8' : '#475569')
        .attr('stroke-width', 1.8);
    });

    // Interquartile Box [Q1, Q3]
    g.append('rect')
      .attr('x', x(summary.q1))
      .attr('y', boxCenterY - boxHeight / 2)
      .attr('width', Math.max(4, x(summary.q3) - x(summary.q1)))
      .attr('height', boxHeight)
      .attr('rx', 4)
      .attr('fill', isDark ? 'rgba(96, 165, 250, 0.24)' : 'rgba(37, 99, 235, 0.16)')
      .attr('stroke', isDark ? '#60a5fa' : '#2563eb')
      .attr('stroke-width', 2);

    // Median Line
    g.append('line')
      .attr('x1', x(summary.median))
      .attr('x2', x(summary.median))
      .attr('y1', boxCenterY - boxHeight / 2)
      .attr('y2', boxCenterY + boxHeight / 2)
      .attr('stroke', isDark ? '#f8fafc' : '#0f172a')
      .attr('stroke-width', 2.6);

    // Quartile Labels
    const labelSpecs = [
      { label: 'Q1', val: summary.q1 },
      { label: 'Med', val: summary.median },
      { label: 'Q3', val: summary.q3 },
    ];
    labelSpecs.forEach((spec) => {
      g.append('text')
        .attr('x', x(spec.val))
        .attr('y', boxCenterY - boxHeight / 2 - 7)
        .attr('text-anchor', 'middle')
        .attr('fill', isDark ? '#cbd5e1' : '#334155')
        .attr('font-family', 'JetBrains Mono, monospace')
        .attr('font-size', '9.5px')
        .text(spec.label);
    });

    // Deterministic Jittered Partner Shipment Points
    const colorScale = d3
      .scaleOrdinal<string, string>()
      .domain(['DEU', 'JPN', 'USA', 'CHE', 'TWN', 'KOR', 'NLD', 'SGP', 'CHN', 'MYS', 'GBR', 'IRL', 'MEX'])
      .range(
        isDark
          ? ['#60a5fa', '#2dd4bf', '#a78bfa', '#34d399', '#38bdf8', '#fbbf24', '#818cf8', '#f472b6']
          : ['#1d4ed8', '#0d9488', '#7c3aed', '#059669', '#0284c7', '#d97706', '#4f46e5', '#db2777'],
      );

    g.selectAll<SVGCircleElement, HistoricalPriceObservation>('circle.jitter-pt')
      .data(observations, (d) => d.id)
      .join('circle')
      .attr('class', 'jitter-pt')
      .attr('cx', (d) => x(d.unitPriceUsd))
      .attr('cy', (_, idx) => {
        // Deterministic golden-ratio vertical jitter within strip
        const offset = (((idx * 0.61803398875) % 1) - 0.5) * 44;
        return jitterCenterY + offset;
      })
      .attr('r', 4.4)
      .attr('fill', (d) =>
        d.unitPriceUsd < summary.lowerFence || d.unitPriceUsd > summary.upperFence
          ? isDark
            ? '#f87171'
            : '#dc2626'
          : colorScale(d.partnerIso),
      )
      .attr('fill-opacity', 0.82)
      .attr('stroke', isDark ? '#0f172a' : '#ffffff')
      .attr('stroke-width', 1.2)
      .style('cursor', 'pointer')
      .on('mouseenter', (event, d) => {
        const [mx, my] = d3.pointer(event, svgEl);
        setHoveredObs({ obs: d, xPx: mx, yPx: my });
      })
      .on('mouseleave', () => setHoveredObs(null));

    // Entered Unit Price Marker Line + Flag
    const markerX = x(enteredPriceUsd);
    const markerColor =
      summary.anomalyLevel === 'HIGH_ANOMALY'
        ? isDark
          ? '#f87171'
          : '#dc2626'
        : summary.anomalyLevel === 'MODERATE'
          ? isDark
            ? '#fbbf24'
            : '#d97706'
          : isDark
            ? '#34d399'
            : '#059669';

    g.append('line')
      .attr('x1', markerX)
      .attr('x2', markerX)
      .attr('y1', -8)
      .attr('y2', innerH)
      .attr('stroke', markerColor)
      .attr('stroke-width', 2.6)
      .attr('stroke-dasharray', summary.anomalyLevel === 'HIGH_ANOMALY' ? '5,3' : null);

    g.append('circle')
      .attr('cx', markerX)
      .attr('cy', boxCenterY)
      .attr('r', 6)
      .attr('fill', markerColor)
      .attr('stroke', isDark ? '#0f172a' : '#ffffff')
      .attr('stroke-width', 2);

    const anchorAlign = markerX > innerW * 0.72 ? 'end' : markerX < innerW * 0.28 ? 'start' : 'middle';
    g.append('text')
      .attr('x', markerX)
      .attr('y', -14)
      .attr('text-anchor', anchorAlign)
      .attr('fill', markerColor)
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '11px')
      .attr('font-weight', '700')
      .text(`DECLARED: $${enteredPriceUsd.toLocaleString()}`);

    return () => {
      svg.selectAll('*').remove();
    };
  }, [enteredPriceUsd, observations, referenceUnit, theme, width]);

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        width={width}
        height={290}
        className="block w-full overflow-visible"
        role="img"
        aria-label="D3 Tukey box-and-jitter distribution plot for customs unit-price anomaly auditing"
      />
      {hoveredObs && (
        <div
          className="pointer-events-none absolute z-20 w-56 rounded-lg border border-rule bg-paper-elevated/95 p-2.5 font-mono text-[11px] shadow-lg backdrop-blur-xs"
          style={{
            left: `${Math.min(Math.max(8, hoveredObs.xPx - 110), Math.max(8, width - 232))}px`,
            top: '8px',
          }}
        >
          <div className="flex justify-between border-b border-rule pb-1 font-semibold text-ink">
            <span>{hoveredObs.obs.id}</span>
            <span>{hoveredObs.obs.period}</span>
          </div>
          <div className="mt-1.5 space-y-0.5 text-ink-muted">
            <div className="flex justify-between">
              <span>Origin:</span>
              <span className="text-ink">
                {hoveredObs.obs.partnerName} ({hoveredObs.obs.partnerIso})
              </span>
            </div>
            <div className="flex justify-between">
              <span>Unit Price ({hoveredObs.obs.incoterm}):</span>
              <span className="font-semibold text-ink">
                ${hoveredObs.obs.unitPriceUsd.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Lot Quantity:</span>
              <span className="text-ink">{hoveredObs.obs.quantityUnits} units</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

