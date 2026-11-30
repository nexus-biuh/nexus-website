import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { ComputedNodeMetrics, SupplyEdge } from '../../types';
import { useTheme } from '../../hooks/useTheme';

interface SimNode extends ComputedNodeMetrics, d3.SimulationNodeDatum {
  pinned?: boolean;
}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  source: string | SimNode;
  target: string | SimNode;
  volumeMusd: number;
  commodityGroup: SupplyEdge['commodityGroup'];
  substitutability: number;
  disruptedFlowMusd: number;
}

interface ForceNetworkGraphProps {
  width: number;
  nodes: ComputedNodeMetrics[];
  edges: SupplyEdge[];
  shockNodeId: string;
  shockMagnitudePct: number;
  onSelectShockNode: (nodeId: string) => void;
}

export function ForceNetworkGraph({
  width,
  nodes,
  edges,
  shockNodeId,
  shockMagnitudePct,
  onSelectShockNode,
}: ForceNetworkGraphProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const { theme } = useTheme();
  const [hoveredNode, setHoveredNode] = useState<ComputedNodeMetrics | null>(null);

  // Preserve node coordinates across shock slider updates so physics don't jump jarringly
  const positionCacheRef = useRef<
    Map<string, { x: number; y: number; fx: number | null; fy: number | null }>
  >(new Map());

  const onSelectShockRef = useRef(onSelectShockNode);
  onSelectShockRef.current = onSelectShockNode;

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || width < 240 || nodes.length === 0) return;

    const height = 470;
    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const isDark = theme === 'dark';
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    const simNodes: SimNode[] = nodes.map((n, idx) => {
      const cached = positionCacheRef.current.get(n.id);
      const angle = (idx / nodes.length) * Math.PI * 2;
      return {
        ...n,
        x: cached?.x ?? width / 2 + Math.cos(angle) * Math.min(width, height) * 0.31,
        y: cached?.y ?? height / 2 + Math.sin(angle) * Math.min(width, height) * 0.31,
        fx: cached?.fx ?? null,
        fy: cached?.fy ?? null,
        pinned: cached?.fx != null,
      };
    });

    const simLinks: SimLink[] = edges
      .filter((e) => nodeMap.has(e.source) && nodeMap.has(e.target))
      .map((e) => {
        const srcMetrics = nodeMap.get(e.source)!;
        const dropRatio =
          e.source === shockNodeId
            ? shockMagnitudePct / 100
            : (srcMetrics.supplyDeficitPct / 100) * 0.7;
        return {
          ...e,
          disruptedFlowMusd: e.volumeMusd * Math.min(1, dropRatio),
        };
      });

    const maxCentrality = Math.max(0.05, d3.max(simNodes, (d) => d.betweennessCentrality) ?? 0.3);
    const radiusScale = d3.scaleSqrt().domain([0, maxCentrality]).range([11, 27]);
    const maxVol = d3.max(simLinks, (d) => d.volumeMusd) ?? 10000;
    const edgeWidthScale = d3.scaleLinear().domain([1500, maxVol]).range([1.2, 5.5]).clamp(true);

    const defs = svg.append('defs');
    const markerConfigs = [
      { id: 'arrow-normal', color: isDark ? '#64748b' : '#94a3b8' },
      { id: 'arrow-shocked', color: isDark ? '#f87171' : '#dc2626' },
    ];
    markerConfigs.forEach((m) => {
      defs
        .append('marker')
        .attr('id', m.id)
        .attr('viewBox', '0 -4 8 8')
        .attr('refX', 7)
        .attr('refY', 0)
        .attr('markerWidth', 5)
        .attr('markerHeight', 5)
        .attr('orient', 'auto')
        .append('path')
        .attr('d', 'M0,-3.5L8,0L0,3.5')
        .attr('fill', m.color);
    });

    const zoomLayer = svg.append('g');

    const zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.65, 2.4])
      .on('zoom', (event) => {
        zoomLayer.attr('transform', event.transform.toString());
      });

    svg.call(zoomBehavior).on('dblclick.zoom', null);

    const linkSelection = zoomLayer
      .append('g')
      .selectAll<SVGLineElement, SimLink>('line')
      .data(simLinks)
      .join('line')
      .attr('stroke-width', (d) => edgeWidthScale(d.volumeMusd))
      .attr('stroke', (d) => {
        if (shockMagnitudePct > 0 && d.disruptedFlowMusd > 250) {
          return isDark ? 'rgba(248, 113, 113, 0.72)' : 'rgba(220, 38, 38, 0.65)';
        }
        return isDark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(100, 116, 139, 0.28)';
      })
      .attr('stroke-dasharray', (d) =>
        shockMagnitudePct > 0 && d.disruptedFlowMusd > 250 ? '5,3' : null,
      )
      .attr('marker-end', (d) =>
        shockMagnitudePct > 0 && d.disruptedFlowMusd > 250
          ? 'url(#arrow-shocked)'
          : 'url(#arrow-normal)',
      );

    const regionColor = (region: ComputedNodeMetrics['region']) => {
      switch (region) {
        case 'East Asia':
          return isDark ? '#60a5fa' : '#2563eb';
        case 'Europe':
          return isDark ? '#2dd4bf' : '#0d9488';
        case 'North America':
          return isDark ? '#a78bfa' : '#7c3aed';
        case 'Southeast Asia':
          return isDark ? '#38bdf8' : '#0284c7';
        case 'South America & Oceania':
          return isDark ? '#34d399' : '#059669';
      }
    };

    const nodeFill = (d: SimNode) => {
      if (d.isShockOrigin && shockMagnitudePct > 0) {
        return isDark ? '#ef4444' : '#dc2626';
      }
      if (shockMagnitudePct > 0 && d.supplyDeficitPct >= 14) {
        return isDark ? '#fb923c' : '#ea580c';
      }
      if (shockMagnitudePct > 0 && d.supplyDeficitPct >= 6) {
        return isDark ? '#fbbf24' : '#d97706';
      }
      return regionColor(d.region);
    };

    const nodeGroup = zoomLayer
      .append('g')
      .selectAll<SVGGElement, SimNode>('g.supply-node')
      .data(simNodes, (d) => d.id)
      .join('g')
      .attr('class', 'supply-node')
      .style('cursor', 'grab')
      .on('mouseenter', (_, d) => setHoveredNode(d))
      .on('mouseleave', () => setHoveredNode(null))
      .on('click', (event, d) => {
        if (event.defaultPrevented) return;
        onSelectShockRef.current(d.id);
      })
      .on('dblclick', (event, d) => {
        event.stopPropagation();
        d.fx = null;
        d.fy = null;
        d.pinned = false;
        const cached = positionCacheRef.current.get(d.id);
        if (cached) {
          cached.fx = null;
          cached.fy = null;
        }
        simulation.alpha(0.3).restart();
      });

    // Shock origin outer halo
    nodeGroup
      .filter((d) => d.isShockOrigin)
      .append('circle')
      .attr('r', (d) => radiusScale(d.betweennessCentrality) + 7)
      .attr('fill', 'none')
      .attr('stroke', shockMagnitudePct > 0 ? '#ef4444' : isDark ? '#60a5fa' : '#2563eb')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '4,3');

    // Main circle sized by Betweenness Centrality
    nodeGroup
      .append('circle')
      .attr('r', (d) => radiusScale(d.betweennessCentrality))
      .attr('fill', nodeFill)
      .attr('stroke', (d) => (d.pinned ? '#facc15' : isDark ? '#0f172a' : '#ffffff'))
      .attr('stroke-width', (d) => (d.pinned ? 2.6 : 2));

    // ISO3 Label inside node
    nodeGroup
      .append('text')
      .text((d) => d.iso3)
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', '#ffffff')
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '10px')
      .attr('font-weight', '700')
      .attr('pointer-events', 'none');

    // Deficit badge underneath disrupted nodes
    nodeGroup
      .filter((d) => shockMagnitudePct > 0 && (d.isShockOrigin || d.supplyDeficitPct >= 2))
      .append('text')
      .text((d) =>
        d.isShockOrigin ? `-${shockMagnitudePct}% EXP` : `-${d.supplyDeficitPct.toFixed(1)}%`,
      )
      .attr('text-anchor', 'middle')
      .attr('y', (d) => radiusScale(d.betweennessCentrality) + 13)
      .attr('fill', (d) =>
        d.isShockOrigin || d.supplyDeficitPct >= 12
          ? isDark
            ? '#fca5a5'
            : '#b91c1c'
          : isDark
            ? '#fcd34d'
            : '#b45309',
      )
      .attr('font-family', 'JetBrains Mono, monospace')
      .attr('font-size', '9.5px')
      .attr('font-weight', '600')
      .attr('pointer-events', 'none');

    const hasCachedPositions = positionCacheRef.current.size === simNodes.length;

    const simulation = d3
      .forceSimulation<SimNode>(simNodes)
      .alpha(hasCachedPositions ? 0.12 : 0.85)
      .force(
        'link',
        d3
          .forceLink<SimNode, SimLink>(simLinks)
          .id((d) => d.id)
          .distance(118)
          .strength(0.38),
      )
      .force('charge', d3.forceManyBody().strength(-420))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('x', d3.forceX(width / 2).strength(0.07))
      .force('y', d3.forceY(height / 2).strength(0.09))
      .force(
        'collide',
        d3.forceCollide<SimNode>().radius((d) => radiusScale(d.betweennessCentrality) + 18),
      );

    const dragBehavior = d3
      .drag<SVGGElement, SimNode>()
      .on('start', (event, d) => {
        if (!event.active) simulation.alphaTarget(0.25).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
        d.pinned = true;
      })
      .on('end', (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        // Keep pinned on drag release (drag-and-pin physics); double-click unpins
        positionCacheRef.current.set(d.id, {
          x: d.x ?? width / 2,
          y: d.y ?? height / 2,
          fx: d.fx ?? null,
          fy: d.fy ?? null,
        });
      });

    nodeGroup.call(dragBehavior);

    simulation.on('tick', () => {
      linkSelection
        .attr('x1', (d) => (d.source as SimNode).x ?? 0)
        .attr('y1', (d) => (d.source as SimNode).y ?? 0)
        .attr('x2', (d) => {
          const src = d.source as SimNode;
          const tgt = d.target as SimNode;
          const dx = (tgt.x ?? 0) - (src.x ?? 0);
          const dy = (tgt.y ?? 0) - (src.y ?? 0);
          const dist = Math.max(1, Math.hypot(dx, dy));
          const targetRadius = radiusScale(tgt.betweennessCentrality) + 4;
          return (tgt.x ?? 0) - (dx / dist) * targetRadius;
        })
        .attr('y2', (d) => {
          const src = d.source as SimNode;
          const tgt = d.target as SimNode;
          const dx = (tgt.x ?? 0) - (src.x ?? 0);
          const dy = (tgt.y ?? 0) - (src.y ?? 0);
          const dist = Math.max(1, Math.hypot(dx, dy));
          const targetRadius = radiusScale(tgt.betweennessCentrality) + 4;
          return (tgt.y ?? 0) - (dy / dist) * targetRadius;
        });

      nodeGroup.attr('transform', (d) => {
        const x = d.x ?? width / 2;
        const y = d.y ?? height / 2;
        positionCacheRef.current.set(d.id, {
          x,
          y,
          fx: d.fx ?? null,
          fy: d.fy ?? null,
        });
        return `translate(${x},${y})`;
      });
    });

    return () => {
      simulation.stop();
      svg.selectAll('*').remove();
    };
  }, [edges, nodes, shockMagnitudePct, shockNodeId, theme, width]);

  return (
    <div className="relative">
      <div className="pointer-events-none absolute left-3 top-2.5 z-10 flex flex-wrap items-center gap-2 font-mono text-[10px] text-ink-muted">
        <span className="rounded border border-rule bg-paper/90 px-2 py-0.5">
          Click node = set shock origin · Drag = pin position · Double-click = unpin · Scroll = zoom
        </span>
      </div>
      <svg
        ref={svgRef}
        width={width}
        height={470}
        className="block w-full rounded-lg bg-scientific-grid"
        role="img"
        aria-label="Interactive D3 force-directed supply chain chokepoint network graph"
      />

      {hoveredNode && (
        <div className="pointer-events-none absolute bottom-3 right-3 z-20 w-72 rounded-xl border border-rule bg-paper-elevated/95 p-3.5 text-xs shadow-lg backdrop-blur-xs">
          <div className="flex items-center justify-between border-b border-rule pb-1.5">
            <span className="font-semibold text-ink">{hoveredNode.label}</span>
            <span className="rounded bg-paper-subtle px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
              {hoveredNode.region}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] text-ink-muted">{hoveredNode.clusterRole}</p>
          <div className="mt-2.5 space-y-1 font-mono text-[11px]">
            <div className="flex justify-between">
              <span className="text-ink-muted">Betweenness Centrality:</span>
              <span className="font-semibold text-ink">
                {hoveredNode.betweennessCentrality.toFixed(3)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Baseline Tech Exports:</span>
              <span className="text-ink">
                ${(hoveredNode.baselineExportMusd / 1000).toFixed(1)}B
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Downstream Supply Deficit:</span>
              <span
                className={
                  hoveredNode.supplyDeficitPct > 10
                    ? 'font-semibold text-red-600 dark:text-red-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }
              >
                {hoveredNode.isShockOrigin
                  ? `${shockMagnitudePct.toFixed(0)}% (Origin Shock)`
                  : `-${hoveredNode.supplyDeficitPct.toFixed(1)}%`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Vulnerability Index:</span>
              <span className="font-semibold text-ink">
                {hoveredNode.vulnerabilityScore.toFixed(1)} / 100
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

