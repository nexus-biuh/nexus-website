import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { TradeQuarterlyPoint } from '../../types';
import { useTheme } from '../../hooks/useTheme';

export interface PartnerShareDatum {
  partnerIso: string;
  partnerName: string;
  region: string;
  reporterTotalMusd: number;
  mirrorTotalMusd: number;
  sharePct: number;
  discrepancyPct: number;
}

interface TradeLineChartProps {
  width: number;
  series: TradeQuarterlyPoint[];
  showMirrorDiscrepancy: boolean;
  brushIndices: [number, number];
  onBrushChange: (nextRange: [number, number]) => void;
}

export function TradeLineChart({
  width,
  series,
  showMirrorDiscrepancy,
  brushIndices,
  onBrushChange,
}: TradeLineChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const { theme } = useTheme();
  const [hoverPoint, setHoverPoint] = useState<{
    point: TradeQuarterlyPoint;
    xPx: number;
    yPx: number;
  } | null>(null);

  const onBrushRef = useRef(onBrushChange);
  onBrushRef.current = onBrushChange;

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || width < 220 || series.length === 0) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();
    setHoverPoint(null);

    const isDark = theme === 'dark';
    const primaryColor = isDark ? '#60a5fa' : '#1d4ed8';
    const mirrorColor = isDark ? '#fbbf24' : '#d97706';
    const gridColor = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(148,163,184,0.26)';
    const axisText = isDark ? '#94a3b8' : '#475569';

    const totalHeight = 400;
    const margin = { top: 18, right: 22, bottom: 112, left: 58 };
    const marginContext = { top: 322, right: 22, bottom: 26, left: 58 };

    const innerW = Math.max(120, width - margin.left - margin.right);
    const mainH = totalHeight - margin.top - margin.bottom;
    const contextH = totalHeight - marginContext.top - marginContext.bottom;

    const startIdx = Math.max(0, Math.min(series.length - 2, brushIndices[0]));
    const endIdx = Math.max(startIdx + 1, Math.min(series.length - 1, brushIndices[1]));
    const visibleSeries = series.slice(startIdx, endIdx + 1);

    const xContext = d3
      .scaleLinear()
      .domain([0, series.length - 1])
      .range([0, innerW]);

    const xMain = d3
      .scaleLinear()
      .domain([startIdx, endIdx])
      .range([0, innerW]);

    const yMax =
      d3.max(visibleSeries, (d) =>
        Math.max(
          d.ciUpperMusd,
          d.reporterValueMusd,
          showMirrorDiscrepancy ? d.mirrorValueMusd : 0,
        ),
      ) ?? 100;

    const yMin =
      d3.min(visibleSeries, (d) =>
        Math.min(
          d.ciLowerMusd,
          d.reporterValueMusd,
          showMirrorDiscrepancy ? d.mirrorValueMusd : d.ciLowerMusd,
        ),
      ) ?? 0;

    const yMain = d3
      .scaleLinear()
      .domain([Math.max(0, yMin * 0.88), yMax * 1.08])
      .nice()
      .range([mainH, 0]);

    const yContextMax =
      d3.max(series, (d) => Math.max(d.ciUpperMusd, d.mirrorValueMusd)) ?? 100;
    const yContext = d3.scaleLinear().domain([0, yContextMax * 1.05]).range([contextH, 0]);

    // Clip path for zoomed main canvas
    const defs = svg.append('defs');
    defs
      .append('clipPath')
      .attr('id', 'nexus-trade-main-clip')
      .append('rect')
      .attr('width', innerW)
      .attr('height', mainH);

    const mainG = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Horizontal Y gridlines
    mainG
      .append('g')
      .call(
        d3
          .axisLeft(yMain)
          .ticks(5)
          .tickSize(-innerW)
          .tickFormat(() => ''),
      )
      .call((g) => g.select('.domain').remove())
      .call((g) => g.selectAll('line').attr('stroke', gridColor).attr('stroke-dasharray', '3,3'));

    const plotG = mainG.append('g').attr('clip-path', 'url(#nexus-trade-main-clip)');

    // 95% Valuation Confidence Band
    const ciArea = d3
      .area<TradeQuarterlyPoint>()
      .x((_, i) => xMain(startIdx + i))
      .y0((d) => yMain(d.ciLowerMusd))
      .y1((d) => yMain(d.ciUpperMusd))
      .curve(d3.curveMonotoneX);

    plotG
      .append('path')
      .datum(visibleSeries)
      .attr('fill', isDark ? 'rgba(96, 165, 250, 0.16)' : 'rgba(29, 78, 216, 0.11)')
      .attr('d', ciArea);

    // Optional Mirror-Trade Discrepancy Shaded Wedge + Mirror Line
    if (showMirrorDiscrepancy) {
      const wedgeArea = d3
        .area<TradeQuarterlyPoint>()
        .x((_, i) => xMain(startIdx + i))
        .y0((d) => yMain(d.reporterValueMusd))
        .y1((d) => yMain(d.mirrorValueMusd))
        .curve(d3.curveMonotoneX);

      plotG
        .append('path')
        .datum(visibleSeries)
        .attr('fill', isDark ? 'rgba(251, 191, 36, 0.15)' : 'rgba(217, 119, 6, 0.14)')
        .attr('d', wedgeArea);

      const mirrorLine = d3
        .line<TradeQuarterlyPoint>()
        .x((_, i) => xMain(startIdx + i))
        .y((d) => yMain(d.mirrorValueMusd))
        .curve(d3.curveMonotoneX);

      plotG
        .append('path')
        .datum(visibleSeries)
        .attr('fill', 'none')
        .attr('stroke', mirrorColor)
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '5,4')
        .attr('d', mirrorLine);
    }

    // Primary Reporter Declared Series Line
    const reporterLine = d3
      .line<TradeQuarterlyPoint>()
      .x((_, i) => xMain(startIdx + i))
      .y((d) => yMain(d.reporterValueMusd))
      .curve(d3.curveMonotoneX);

    plotG
      .append('path')
      .datum(visibleSeries)
      .attr('fill', 'none')
      .attr('stroke', primaryColor)
      .attr('stroke-width', 2.5)
      .attr('d', reporterLine);

    // Data vertices
    plotG
      .selectAll('circle.rep-dot')
      .data(visibleSeries)
      .join('circle')
      .attr('class', 'rep-dot')
      .attr('cx', (_, i) => xMain(startIdx + i))
      .attr('cy', (d) => yMain(d.reporterValueMusd))
      .attr('r', visibleSeries.length <= 16 ? 3.4 : 2.5)
      .attr('fill', primaryColor);

    // Axes
    const tickCount = Math.min(visibleSeries.length, width < 480 ? 4 : 8);
    const xAxisMain = d3
      .axisBottom(xMain)
      .ticks(tickCount)
      .tickFormat((idxVal) => {
        const idx = Math.round(Number(idxVal));
        return series[idx]?.period ?? '';
      });

    mainG
      .append('g')
      .attr('transform', `translate(0,${mainH})`)
      .call(xAxisMain)
      .call((g) => g.select('.domain').attr('stroke', gridColor))
      .call((g) =>
        g
          .selectAll('text')
          .attr('fill', axisText)
          .attr('font-family', 'JetBrains Mono, monospace')
          .attr('font-size', '10.5px'),
      );

    mainG
      .append('g')
      .call(
        d3
          .axisLeft(yMain)
          .ticks(5)
          .tickFormat((v) => `$${d3.format(',.0f')(Number(v))}M`),
      )
      .call((g) => g.select('.domain').remove())
      .call((g) =>
        g
          .selectAll('text')
          .attr('fill', axisText)
          .attr('font-family', 'JetBrains Mono, monospace')
          .attr('font-size', '10.5px'),
      );

    // Interactive Crosshair Group
    const crosshairG = mainG.append('g').style('display', 'none');
    const crosshairLine = crosshairG
      .append('line')
      .attr('y1', 0)
      .attr('y2', mainH)
      .attr('stroke', axisText)
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3');

    const focusPrimary = crosshairG
      .append('circle')
      .attr('r', 5)
      .attr('fill', primaryColor)
      .attr('stroke', isDark ? '#0f172a' : '#ffffff')
      .attr('stroke-width', 2);

    const focusMirror = crosshairG
      .append('circle')
      .attr('r', 4.5)
      .attr('fill', mirrorColor)
      .attr('stroke', isDark ? '#0f172a' : '#ffffff')
      .attr('stroke-width', 2)
      .style('display', showMirrorDiscrepancy ? 'inline' : 'none');

    // Transparent hover capture overlay
    mainG
      .append('rect')
      .attr('width', innerW)
      .attr('height', mainH)
      .attr('fill', 'transparent')
      .style('cursor', 'crosshair')
      .on('mousemove', (event: MouseEvent) => {
        const [mx] = d3.pointer(event);
        const rawIdx = Math.round(xMain.invert(mx));
        const clampedIdx = Math.max(startIdx, Math.min(endIdx, rawIdx));
        const pt = series[clampedIdx];
        if (!pt) return;

        const cx = xMain(clampedIdx);
        const cy = yMain(pt.reporterValueMusd);

        crosshairG.style('display', null);
        crosshairLine.attr('x1', cx).attr('x2', cx);
        focusPrimary.attr('cx', cx).attr('cy', cy);
        if (showMirrorDiscrepancy) {
          focusMirror.attr('cx', cx).attr('cy', yMain(pt.mirrorValueMusd));
        }

        setHoverPoint({
          point: pt,
          xPx: cx + margin.left,
          yPx: cy + margin.top,
        });
      })
      .on('mouseleave', () => {
        crosshairG.style('display', 'none');
        setHoverPoint(null);
      });

    // ---------- Context Brush Timeline ----------
    const contextG = svg
      .append('g')
      .attr('transform', `translate(${marginContext.left},${marginContext.top})`);

    contextG
      .append('text')
      .attr('x', 0)
      .attr('y', -7)
      .attr('fill', axisText)
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '10px')
      .text('BRUSH TIMELINE WINDOW TO FILTER MAIN SERIES & PARTNER SHARES');

    const contextArea = d3
      .area<TradeQuarterlyPoint>()
      .x((_, i) => xContext(i))
      .y0(contextH)
      .y1((d) => yContext(d.reporterValueMusd))
      .curve(d3.curveMonotoneX);

    contextG
      .append('path')
      .datum(series)
      .attr('fill', isDark ? 'rgba(96,165,250,0.22)' : 'rgba(29,78,216,0.16)')
      .attr('stroke', primaryColor)
      .attr('stroke-width', 1.2)
      .attr('d', contextArea);

    contextG
      .append('g')
      .attr('transform', `translate(0,${contextH})`)
      .call(
        d3
          .axisBottom(xContext)
          .ticks(width < 480 ? 4 : 7)
          .tickFormat((idxVal) => series[Math.round(Number(idxVal))]?.period ?? ''),
      )
      .call((g) => g.select('.domain').attr('stroke', gridColor))
      .call((g) =>
        g
          .selectAll('text')
          .attr('fill', axisText)
          .attr('font-family', 'JetBrains Mono, monospace')
          .attr('font-size', '9.5px'),
      );

    let isProgrammaticMove = true;
    const brush = d3
      .brushX()
      .extent([
        [0, 0],
        [innerW, contextH],
      ])
      .on('end', (event: d3.D3BrushEvent<unknown>) => {
        if (isProgrammaticMove) return;
        if (!event.selection) {
          onBrushRef.current([0, series.length - 1]);
          return;
        }
        const [px0, px1] = event.selection as [number, number];
        const i0 = Math.max(0, Math.round(xContext.invert(px0)));
        const i1 = Math.min(series.length - 1, Math.max(i0 + 1, Math.round(xContext.invert(px1))));
        if (i0 !== startIdx || i1 !== endIdx) {
          onBrushRef.current([i0, i1]);
        }
      });

    const brushG = contextG.append('g').call(brush);
    brushG.call(brush.move, [xContext(startIdx), xContext(endIdx)]);
    isProgrammaticMove = false;

    return () => {
      svg.selectAll('*').remove();
    };
  }, [brushIndices, series, showMirrorDiscrepancy, theme, width]);

  const discrepancyPct = hoverPoint
    ? ((hoverPoint.point.mirrorValueMusd - hoverPoint.point.reporterValueMusd) /
        Math.max(1e-6, hoverPoint.point.reporterValueMusd)) *
      100
    : 0;

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        width={width}
        height={400}
        className="block w-full overflow-visible"
        role="img"
        aria-label="Interactive D3 bilateral trade line and confidence band chart with brush zoom timeline"
      />
      {hoverPoint && (
        <div
          className="pointer-events-none absolute z-20 w-60 rounded-lg border border-rule bg-paper-elevated/95 p-3 text-xs shadow-lg backdrop-blur-xs"
          style={{
            left: `${Math.min(Math.max(12, hoverPoint.xPx - 120), Math.max(12, width - 252))}px`,
            top: '12px',
          }}
        >
          <div className="flex items-center justify-between border-b border-rule pb-1.5 font-mono font-semibold text-ink">
            <span>{hoverPoint.point.period}</span>
            <span className="text-[10px] text-ink-faint">QUARTERLY</span>
          </div>
          <div className="mt-2 space-y-1 font-mono text-[11.5px]">
            <div className="flex justify-between">
              <span className="text-ink-muted">Reporter CIF:</span>
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                ${hoverPoint.point.reporterValueMusd.toFixed(1)}M
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">95% Val. Band:</span>
              <span className="text-ink">
                [${hoverPoint.point.ciLowerMusd.toFixed(0)}M, ${hoverPoint.point.ciUpperMusd.toFixed(0)}M]
              </span>
            </div>
            {showMirrorDiscrepancy && (
              <>
                <div className="flex justify-between">
                  <span className="text-ink-muted">Mirror FOB:</span>
                  <span className="font-semibold text-amber-600 dark:text-amber-400">
                    ${hoverPoint.point.mirrorValueMusd.toFixed(1)}M
                  </span>
                </div>
                <div className="flex justify-between border-t border-rule pt-1">
                  <span className="text-ink-muted">Mirror Wedge:</span>
                  <span
                    className={
                      Math.abs(discrepancyPct) > 10
                        ? 'font-semibold text-red-600 dark:text-red-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }
                  >
                    {discrepancyPct >= 0 ? '+' : ''}
                    {discrepancyPct.toFixed(1)}%
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Synchronized Top-8 Partner Shares Horizontal D3 Bar Chart ---------- */

interface PartnerShareBarChartProps {
  width: number;
  partners: PartnerShareDatum[];
  selectedPartnerIso: string;
  onSelectPartner: (iso: string) => void;
}

export function PartnerShareBarChart({
  width,
  partners,
  selectedPartnerIso,
  onSelectPartner,
}: PartnerShareBarChartProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const { theme } = useTheme();
  const [hoveredPartner, setHoveredPartner] = useState<PartnerShareDatum | null>(null);

  const onSelectRef = useRef(onSelectPartner);
  onSelectRef.current = onSelectPartner;

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || width < 200 || partners.length === 0) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const isDark = theme === 'dark';
    const top8 = partners.slice(0, 8);
    const height = 340;
    const margin = { top: 10, right: 56, bottom: 26, left: 108 };
    const innerW = Math.max(80, width - margin.left - margin.right);
    const innerH = height - margin.top - margin.bottom;

    const xMax = Math.max(25, (d3.max(top8, (d) => d.sharePct) ?? 30) * 1.15);
    const x = d3.scaleLinear().domain([0, xMax]).range([0, innerW]);
    const y = d3
      .scaleBand<string>()
      .domain(top8.map((d) => d.partnerIso))
      .range([0, innerH])
      .padding(0.28);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(4)
          .tickSize(-innerH)
          .tickFormat((v) => `${Number(v)}%`),
      )
      .call((sel) => sel.select('.domain').remove())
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
          .attr('font-size', '10px'),
      );

    g.append('g')
      .call(
        d3.axisLeft(y).tickFormat((iso) => {
          const item = top8.find((p) => p.partnerIso === iso);
          return item ? `${item.partnerName}` : iso;
        }),
      )
      .call((sel) => sel.select('.domain').remove())
      .call((sel) => sel.selectAll('line').remove())
      .call((sel) =>
        sel
          .selectAll('text')
          .attr('fill', isDark ? '#e2e8f0' : '#1e293b')
          .attr('font-size', '11.5px')
          .attr('font-weight', '500'),
      );

    const bars = g
      .selectAll<SVGRectElement, PartnerShareDatum>('rect.partner-bar')
      .data(top8, (d) => d.partnerIso)
      .join('rect')
      .attr('class', 'partner-bar')
      .attr('x', 0)
      .attr('y', (d) => y(d.partnerIso) ?? 0)
      .attr('height', y.bandwidth())
      .attr('rx', 4)
      .style('cursor', 'pointer')
      .attr('fill', (d) => {
        if (selectedPartnerIso !== 'ALL' && selectedPartnerIso === d.partnerIso) {
          return isDark ? '#2dd4bf' : '#0d9488';
        }
        return isDark ? '#3b82f6' : '#2563eb';
      })
      .attr('fill-opacity', (d) =>
        selectedPartnerIso === 'ALL' || selectedPartnerIso === d.partnerIso ? 0.9 : 0.35,
      )
      .on('mouseenter', (_, d) => setHoveredPartner(d))
      .on('mouseleave', () => setHoveredPartner(null))
      .on('click', (_, d) => {
        onSelectRef.current(selectedPartnerIso === d.partnerIso ? 'ALL' : d.partnerIso);
      });

    bars
      .attr('width', 0)
      .transition()
      .duration(350)
      .attr('width', (d) => x(d.sharePct));

    g.selectAll('text.share-label')
      .data(top8)
      .join('text')
      .attr('class', 'share-label')
      .attr('x', (d) => x(d.sharePct) + 6)
      .attr('y', (d) => (y(d.partnerIso) ?? 0) + y.bandwidth() / 2 + 3.5)
      .attr('fill', isDark ? '#cbd5e1' : '#334155')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '10.5px')
      .text((d) => `${d.sharePct.toFixed(1)}%`);

    return () => {
      svg.selectAll('*').remove();
    };
  }, [partners, selectedPartnerIso, theme, width]);

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        width={width}
        height={340}
        className="block w-full"
        role="img"
        aria-label="Synchronized D3 horizontal bar chart of top 8 partner trade shares"
      />
      {hoveredPartner && (
        <div className="mt-2 rounded-lg border border-rule bg-paper-subtle/80 px-3 py-2 font-mono text-[11px] text-ink">
          <span className="font-semibold">
            {hoveredPartner.partnerName} ({hoveredPartner.partnerIso})
          </span>{' '}
          · Brushed CIF: <strong>${hoveredPartner.reporterTotalMusd.toFixed(0)}M</strong> · Share:{' '}
          <strong>{hoveredPartner.sharePct.toFixed(1)}%</strong> · Mirror Gap:{' '}
          <strong
            className={
              Math.abs(hoveredPartner.discrepancyPct) > 10
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }
          >
            {hoveredPartner.discrepancyPct >= 0 ? '+' : ''}
            {hoveredPartner.discrepancyPct.toFixed(1)}%
          </strong>{' '}
          <span className="text-ink-faint">(click bar to isolate)</span>
        </div>
      )}
    </div>
  );
}

