import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { WORLD_LAND_GEO } from '../../data/worldLandGeo';
import { useResizeObserver } from '../../hooks/useResizeObserver';
import { useTheme } from '../../hooks/useTheme';

interface GlobeHub {
  id: string;
  code: string;
  name: string;
  coords: [number, number]; // [lon, lat]
  role: string;
  anchor?: boolean; // Primary anchor hubs: Hainan & Germany
}

interface RouteTemplate {
  source: string;
  target: string;
  paletteIndex: number;
  weight: number; // higher weight = spawns more frequently
}

interface ActiveFlightArc {
  id: number;
  source: GlobeHub;
  target: GlobeHub;
  interp: (t: number) => [number, number];
  maxAltitude: number;
  bornAt: number;
  travelDuration: number;
  fadeDuration: number;
  paletteIndex: number;
  impactTriggered: boolean;
}

interface ImpactRipple {
  coords: [number, number];
  bornAt: number;
  duration: number;
  paletteIndex: number;
}

const GLOBE_HUBS: GlobeHub[] = [
  {
    id: 'HAINAN',
    code: 'HAINAN · BiUH',
    name: 'Hainan, China (BiUH · Yangpu FTP)',
    coords: [109.5, 19.8],
    role: 'Nexus Data Lab Home · Hainan Bielefeld University of Applied Sciences',
    anchor: true,
  },
  {
    id: 'GERMANY',
    code: 'GERMANY · HSBI',
    name: 'Germany (Bielefeld / Frankfurt / Hamburg)',
    coords: [8.53, 52.03],
    role: 'HSBI Founding Partner · Industrial Machinery, Optics & EU Trade Core',
    anchor: true,
  },
  {
    id: 'SHANGHAI',
    code: 'SHA',
    name: 'Shanghai / Yangtze Delta, China',
    coords: [121.47, 31.23],
    role: 'Semiconductors, EV Batteries & Maritime Comex Megaport',
  },
  {
    id: 'ROTTERDAM',
    code: 'NLD',
    name: 'Netherlands (Rotterdam / Eindhoven)',
    coords: [4.9, 52.1],
    role: 'Photolithography Systems & European Maritime Gateway',
  },
  {
    id: 'SINGAPORE',
    code: 'SGP',
    name: 'Singapore',
    coords: [103.82, 1.35],
    role: 'ASEAN Maritime Chokepoint & Data-Center Compute Hub',
  },
  {
    id: 'TOKYO',
    code: 'JPN',
    name: 'Japan (Tokyo / Kyushu)',
    coords: [139.69, 35.68],
    role: 'Silicon Wafers, Photoresists & Precision Equipment',
  },
  {
    id: 'SEOUL',
    code: 'KOR',
    name: 'South Korea (Seoul / Gyeonggi)',
    coords: [126.97, 37.56],
    role: 'High-Bandwidth Memory (HBM) & Cathode Precursors',
  },
  {
    id: 'JAKARTA',
    code: 'IDN',
    name: 'Indonesia (Sulawesi / Jakarta)',
    coords: [119.4, -3.5],
    role: 'Processed Battery-Grade Nickel & Critical Minerals',
  },
  {
    id: 'PERTH',
    code: 'AUS',
    name: 'Australia (Pilbara / Perth)',
    coords: [115.86, -31.95],
    role: 'Hard-Rock Lithium Spodumene & Mineral Exports',
  },
  {
    id: 'DUBAI',
    code: 'ARE',
    name: 'United Arab Emirates (Jebel Ali)',
    coords: [55.27, 25.2],
    role: 'Eurasian Air-Sea Transshipment & Energy Hub',
  },
  {
    id: 'LONDON',
    code: 'GBR',
    name: 'United Kingdom (London / Cambridge)',
    coords: [-0.12, 51.5],
    role: 'Chip Architecture, Commodity Finance & Maritime Insurance',
  },
  {
    id: 'MUMBAI',
    code: 'IND',
    name: 'India (Mumbai / Bengaluru)',
    coords: [72.87, 19.07],
    role: 'Indian Ocean Trade Corridor & Digital Services',
  },
  {
    id: 'USA',
    code: 'USA',
    name: 'United States (Silicon Valley / NY)',
    coords: [-98.0, 38.5],
    role: 'AI Compute Design, Bilateral Tariff Policy & Global Demand',
  },
  {
    id: 'CHILE',
    code: 'CHL',
    name: 'Chile (Atacama / Antofagasta)',
    coords: [-70.4, -23.6],
    role: 'Refined Battery-Grade Lithium Carbonate (HS 283691)',
  },
  {
    id: 'BRAZIL',
    code: 'BRA',
    name: 'Brazil (Santos / São Paulo)',
    coords: [-46.63, -23.55],
    role: 'Strategic Minerals, Agribusiness & South-South Comex',
  },
];

const HUB_BY_ID = new Map(GLOBE_HUBS.map((h) => [h.id, h]));

// Weighted dynamic route pool heavily centered on Hainan <-> Germany & global spoke corridors
const ROUTE_POOL: RouteTemplate[] = [
  // Flagship Sino-German (Hainan <-> Germany) bidirectional bridge
  { source: 'HAINAN', target: 'GERMANY', paletteIndex: 0, weight: 5 },
  { source: 'GERMANY', target: 'HAINAN', paletteIndex: 0, weight: 5 },
  // Hainan regional & global spokes
  { source: 'SINGAPORE', target: 'HAINAN', paletteIndex: 1, weight: 3 },
  { source: 'HAINAN', target: 'TOKYO', paletteIndex: 1, weight: 3 },
  { source: 'SEOUL', target: 'HAINAN', paletteIndex: 1, weight: 3 },
  { source: 'PERTH', target: 'HAINAN', paletteIndex: 2, weight: 3 },
  { source: 'JAKARTA', target: 'HAINAN', paletteIndex: 2, weight: 3 },
  { source: 'HAINAN', target: 'ROTTERDAM', paletteIndex: 0, weight: 3 },
  { source: 'DUBAI', target: 'HAINAN', paletteIndex: 2, weight: 2 },
  { source: 'MUMBAI', target: 'HAINAN', paletteIndex: 1, weight: 2 },
  { source: 'CHILE', target: 'HAINAN', paletteIndex: 2, weight: 2 },
  { source: 'BRAZIL', target: 'HAINAN', paletteIndex: 2, weight: 2 },
  // Germany European & intercontinental spokes
  { source: 'ROTTERDAM', target: 'GERMANY', paletteIndex: 1, weight: 2 },
  { source: 'GERMANY', target: 'SHANGHAI', paletteIndex: 0, weight: 3 },
  { source: 'SHANGHAI', target: 'GERMANY', paletteIndex: 0, weight: 3 },
  { source: 'GERMANY', target: 'USA', paletteIndex: 1, weight: 2 },
  { source: 'USA', target: 'GERMANY', paletteIndex: 1, weight: 2 },
  { source: 'GERMANY', target: 'SINGAPORE', paletteIndex: 1, weight: 2 },
  { source: 'GERMANY', target: 'TOKYO', paletteIndex: 1, weight: 2 },
  { source: 'LONDON', target: 'GERMANY', paletteIndex: 1, weight: 2 },
  { source: 'BRAZIL', target: 'GERMANY', paletteIndex: 2, weight: 2 },
  { source: 'DUBAI', target: 'GERMANY', paletteIndex: 2, weight: 2 },
  // Key UN Comex global supply arcs
  { source: 'SHANGHAI', target: 'USA', paletteIndex: 1, weight: 2 },
  { source: 'CHILE', target: 'SHANGHAI', paletteIndex: 2, weight: 2 },
];

const WEIGHTED_ROUTES: RouteTemplate[] = ROUTE_POOL.flatMap((r) =>
  Array.from({ length: r.weight }, () => r),
);

const DEG2RAD = Math.PI / 180;

/**
 * Projects a spherical [lon, lat] point lifted to radial multiplier `altMult >= 1`
 * in exact alignment with `d3.geoOrthographic().scale(R).translate([cx, cy]).rotate(rot)`.
 * Returns null if occluded behind the solid Earth sphere.
 */
function project3DLofted(
  lonDeg: number,
  latDeg: number,
  altMult: number,
  rot: [number, number, number],
  cx: number,
  cy: number,
  radius: number,
): [number, number] | null {
  const lam = lonDeg * DEG2RAD;
  const phi = latDeg * DEG2RAD;
  const lam0 = -rot[0] * DEG2RAD;
  const phi0 = -rot[1] * DEG2RAD;
  const dLam = lam - lam0;

  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const cosPhi0 = Math.cos(phi0);
  const sinPhi0 = Math.sin(phi0);
  const cosDLam = Math.cos(dLam);

  const xCam = cosPhi * Math.sin(dLam);
  const yCam = sinPhi * cosPhi0 - cosPhi * sinPhi0 * cosDLam;
  const zCam = sinPhi * sinPhi0 + cosPhi * cosPhi0 * cosDLam;

  const mx = altMult * xCam;
  const my = altMult * yCam;
  const mz = altMult * zCam;

  // Occluded by the unit sphere if behind the limb (mz < 0) and within cylinder r < 1
  if (mz < 0 && mx * mx + my * my < 1) {
    return null;
  }

  return [cx + radius * mx, cy - radius * my];
}

export function HeroNetworkGraph() {
  const { containerRef, dimensions } = useResizeObserver<HTMLDivElement>(500, 390);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();

  const [hoveredHub, setHoveredHub] = useState<GlobeHub | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  hoveredIdRef.current = hoveredHub?.id ?? null;

  // Center initial camera squarely over Eurasia [-60, -34, 0] so BOTH Hainan & Germany shine simultaneously!
  const baseCenterRef = useRef<[number, number]>([-60, -34]);
  const rotationRef = useRef<[number, number, number]>([-60, -34, 0]);
  const isDraggingRef = useRef<boolean>(false);
  const userDraggedAtRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || dimensions.width < 160) return;

    const width = dimensions.width;
    const height = 390;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isDark = theme === 'dark';
    const radius = Math.min(width, height) * 0.445;
    const cx = width / 2;
    const cy = height / 2;

    const projection = d3
      .geoOrthographic()
      .scale(radius)
      .translate([cx, cy])
      .clipAngle(90)
      .precision(0.35);

    const geoPath = d3.geoPath(projection, ctx);
    const graticule = d3.geoGraticule10();

    // Subtle background starfield dots for depth in dark mode
    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: (((i * 73 + 19) % 97) / 97) * width,
      y: (((i * 41 + 31) % 89) / 89) * height,
      r: 0.6 + (i % 3) * 0.45,
      phase: i * 0.7,
    }));

    // Palette: [0] Sino-German Emerald-Cyan, [1] Compute Electric Sky/Indigo, [2] Critical Amber/Gold
    const palettes = isDark
      ? [
          { core: '52, 211, 153', head: '#a7f3d0' },
          { core: '56, 189, 248', head: '#e0f2fe' },
          { core: '251, 191, 36', head: '#fef3c7' },
        ]
      : [
          { core: '5, 150, 105', head: '#10b981' },
          { core: '37, 99, 235', head: '#3b82f6' },
          { core: '217, 119, 6', head: '#f59e0b' },
        ];

    const flights: ActiveFlightArc[] = [];
    const ripples: ImpactRipple[] = [];
    let nextFlightId = 1;
    let lastSpawnMs = -1000;

    const spawnFlight = (nowMs: number, forcedTemplate?: RouteTemplate) => {
      const tpl =
        forcedTemplate ??
        WEIGHTED_ROUTES[Math.floor(Math.random() * WEIGHTED_ROUTES.length)];
      const source = HUB_BY_ID.get(tpl.source);
      const target = HUB_BY_ID.get(tpl.target);
      if (!source || !target) return;

      const geoDist = d3.geoDistance(source.coords, target.coords); // 0 .. PI
      const maxAltitude = 0.08 + Math.min(0.24, geoDist * 0.14);

      flights.push({
        id: nextFlightId++,
        source,
        target,
        interp: d3.geoInterpolate(source.coords, target.coords),
        maxAltitude,
        bornAt: nowMs,
        travelDuration: 1550 + geoDist * 680,
        fadeDuration: 1350,
        paletteIndex: tpl.paletteIndex,
        impactTriggered: false,
      });
    };

    // Seed initial live flights immediately so the globe is alive on frame 0
    spawnFlight(-600, ROUTE_POOL[0]); // Hainan -> Germany
    spawnFlight(-150, ROUTE_POOL[1]); // Germany -> Hainan
    spawnFlight(-900, ROUTE_POOL[3]); // Hainan -> Tokyo
    spawnFlight(-400, ROUTE_POOL[5]); // Perth -> Hainan
    spawnFlight(-250, ROUTE_POOL[13]); // Germany -> Shanghai

    // Permanent subtle Hainan <-> Germany great-circle ground track
    const sinoGermanInterp = d3.geoInterpolate(
      HUB_BY_ID.get('HAINAN')!.coords,
      HUB_BY_ID.get('GERMANY')!.coords,
    );
    const sinoGermanGroundLine = {
      type: 'LineString' as const,
      coordinates: Array.from({ length: 48 }, (_, i) => sinoGermanInterp(i / 47)),
    };

    let visibleProjectedHubs: { hub: GlobeHub; x: number; y: number }[] = [];

    const drawLoftedSegment = (
      flight: ActiveFlightArc,
      tStart: number,
      tEnd: number,
      rot: [number, number, number],
      strokeStyle: string,
      lineWidth: number,
    ) => {
      const samples = 28;
      ctx.beginPath();
      let penDown = false;
      for (let i = 0; i <= samples; i++) {
        const t = tStart + (tEnd - tStart) * (i / samples);
        const [lon, lat] = flight.interp(t);
        const alt = 1 + flight.maxAltitude * Math.sin(Math.PI * t);
        const pt = project3DLofted(lon, lat, alt, rot, cx, cy, radius);
        if (!pt) {
          penDown = false;
          continue;
        }
        if (!penDown) {
          ctx.moveTo(pt[0], pt[1]);
          penDown = true;
        } else {
          ctx.lineTo(pt[0], pt[1]);
        }
      }
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.stroke();
    };

    const renderFrame = (elapsedMs: number) => {
      // Spawn a new dynamic arc every ~420ms (capped cleanly at 11 concurrent flights)
      if (elapsedMs - lastSpawnMs > 420 && flights.length < 11) {
        spawnFlight(elapsedMs);
        lastSpawnMs = elapsedMs;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // Subtle starfield in dark mode
      if (isDark) {
        for (const st of stars) {
          const distCenter = Math.hypot(st.x - cx, st.y - cy);
          if (distCenter < radius * 1.04) continue;
          const tw = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(elapsedMs / 900 + st.phase));
          ctx.fillStyle = `rgba(148, 163, 184, ${tw})`;
          ctx.beginPath();
          ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const rot = rotationRef.current;
      projection.rotate(rot);
      const centerLonLat: [number, number] = [-rot[0], -rot[1]];

      // 1. Atmospheric Outer Fresnel Glow
      const atmoGrad = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.2);
      atmoGrad.addColorStop(
        0,
        isDark ? 'rgba(56, 189, 248, 0.20)' : 'rgba(37, 99, 235, 0.13)',
      );
      atmoGrad.addColorStop(
        0.55,
        isDark ? 'rgba(16, 185, 129, 0.08)' : 'rgba(13, 148, 136, 0.05)',
      );
      atmoGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = atmoGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.2, 0, Math.PI * 2);
      ctx.fill();

      // 2. Deep 3D Ocean Sphere
      const oceanGrad = ctx.createRadialGradient(
        cx - radius * 0.34,
        cy - radius * 0.34,
        radius * 0.08,
        cx,
        cy,
        radius,
      );
      if (isDark) {
        oceanGrad.addColorStop(0, '#192b4d');
        oceanGrad.addColorStop(0.6, '#0d172a');
        oceanGrad.addColorStop(1, '#060b16');
      } else {
        oceanGrad.addColorStop(0, '#f4f9ff');
        oceanGrad.addColorStop(0.68, '#dbeafe');
        oceanGrad.addColorStop(1, '#cbd5e1');
      }
      ctx.beginPath();
      geoPath({ type: 'Sphere' });
      ctx.fillStyle = oceanGrad;
      ctx.fill();

      // 3. Spherical Graticule
      ctx.beginPath();
      geoPath(graticule);
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.10)' : 'rgba(71, 85, 105, 0.11)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // 4. Continents
      ctx.beginPath();
      geoPath(WORLD_LAND_GEO);
      ctx.fillStyle = isDark ? 'rgba(30, 41, 59, 0.94)' : 'rgba(255, 255, 255, 0.95)';
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.38)' : 'rgba(100, 116, 139, 0.42)';
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // 5. Subtle Permanent Sino-German Ground Shadow Track
      ctx.save();
      ctx.beginPath();
      geoPath(sinoGermanGroundLine);
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.32)' : 'rgba(5, 150, 105, 0.30)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      // 6. Globe Rim Highlight
      ctx.beginPath();
      geoPath({ type: 'Sphere' });
      ctx.strokeStyle = isDark ? 'rgba(96, 165, 250, 0.36)' : 'rgba(37, 99, 235, 0.28)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // 7. Expanding Arrival Impact Ripples on Surface Hubs
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        const age = elapsedMs - rip.bornAt;
        if (age >= rip.duration) {
          ripples.splice(i, 1);
          continue;
        }
        if (d3.geoDistance(rip.coords, centerLonLat) >= Math.PI / 2 - 0.02) continue;
        const pt = projection(rip.coords);
        if (!pt) continue;

        const p = age / rip.duration;
        const pal = palettes[rip.paletteIndex % palettes.length];
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 4 + p * 17, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${pal.core}, ${(1 - p) * 0.78})`;
        ctx.lineWidth = 1.6 * (1 - p * 0.5);
        ctx.stroke();
      }

      // 8. Dynamic 3D Lofted Flight Arcs + Glowing Comet Heads
      for (let i = flights.length - 1; i >= 0; i--) {
        const fl = flights[i];
        const age = elapsedMs - fl.bornAt;
        const totalLife = fl.travelDuration + fl.fadeDuration;
        if (age >= totalLife) {
          flights.splice(i, 1);
          continue;
        }

        const headT = Math.min(1, Math.max(0, age / fl.travelDuration));
        const fadeP =
          age > fl.travelDuration ? (age - fl.travelDuration) / fl.fadeDuration : 0;
        const tailT = fadeP > 0 ? Math.min(0.98, fadeP * 0.98) : Math.max(0, headT - 0.55);

        if (headT >= 1 && !fl.impactTriggered) {
          fl.impactTriggered = true;
          ripples.push({
            coords: fl.target.coords,
            bornAt: elapsedMs,
            duration: 1050,
            paletteIndex: fl.paletteIndex,
          });
        }

        const pal = palettes[fl.paletteIndex % palettes.length];
        const isSinoGerman =
          (fl.source.id === 'HAINAN' && fl.target.id === 'GERMANY') ||
          (fl.source.id === 'GERMANY' && fl.target.id === 'HAINAN');
        const alphaScale = (1 - fadeP) * (isSinoGerman ? 1 : 0.86);

        // Faint full-arc guide while active
        drawLoftedSegment(
          fl,
          0,
          headT,
          rot,
          `rgba(${pal.core}, ${0.18 * alphaScale})`,
          isSinoGerman ? 1.5 : 1.0,
        );

        // Luminous active comet body [tailT -> headT] in 3 brightness tiers for smooth taper
        if (headT > tailT + 0.01) {
          const midT = tailT + (headT - tailT) * 0.55;
          drawLoftedSegment(
            fl,
            tailT,
            midT,
            rot,
            `rgba(${pal.core}, ${0.42 * alphaScale})`,
            isSinoGerman ? 1.8 : 1.35,
          );
          drawLoftedSegment(
            fl,
            midT,
            headT,
            rot,
            `rgba(${pal.core}, ${0.92 * alphaScale})`,
            isSinoGerman ? 2.7 : 2.1,
          );
        }

        // Bright glowing comet tip while in flight
        if (age <= fl.travelDuration) {
          const [hLon, hLat] = fl.interp(headT);
          const hAlt = 1 + fl.maxAltitude * Math.sin(Math.PI * headT);
          const headPt = project3DLofted(hLon, hLat, hAlt, rot, cx, cy, radius);
          if (headPt) {
            ctx.save();
            ctx.shadowColor = `rgba(${pal.core}, 0.95)`;
            ctx.shadowBlur = 10;
            ctx.fillStyle = pal.head;
            ctx.beginPath();
            ctx.arc(headPt[0], headPt[1], isSinoGerman ? 3.1 : 2.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      // 9. Surface Hub Nodes & Anchor Beacons (Hainan & Germany)
      const nextVisible: { hub: GlobeHub; x: number; y: number }[] = [];
      for (const hub of GLOBE_HUBS) {
        const dist = d3.geoDistance(hub.coords, centerLonLat);
        if (dist < Math.PI / 2 - 0.02) {
          const pt = projection(hub.coords);
          if (pt) nextVisible.push({ hub, x: pt[0], y: pt[1] });
        }
      }
      visibleProjectedHubs = nextVisible;

      const pulse = 0.5 + 0.5 * Math.sin(elapsedMs / 460);
      const activeHoverId = hoveredIdRef.current;

      for (const { hub, x, y } of nextVisible) {
        const isHovered = activeHoverId === hub.id;
        if (hub.anchor) {
          // Dual-ring beacon for Hainan & Germany
          ctx.beginPath();
          ctx.arc(x, y, 7 + pulse * 6, 0, Math.PI * 2);
          ctx.fillStyle = isDark
            ? 'rgba(52, 211, 153, 0.18)'
            : 'rgba(5, 150, 105, 0.16)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(x, y, 5.2, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? '#34d399' : '#059669';
          ctx.fill();
          ctx.lineWidth = 1.8;
          ctx.strokeStyle = isDark ? '#ecfdf5' : '#ffffff';
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(x, y, isHovered ? 4.4 : 2.8, 0, Math.PI * 2);
          ctx.fillStyle = isHovered
            ? isDark
              ? '#fbbf24'
              : '#d97706'
            : isDark
              ? '#7dd3fc'
              : '#2563eb';
          ctx.fill();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = isDark ? '#0b0f19' : '#ffffff';
          ctx.stroke();
        }
      }

      // Crisp Callout Pills strictly for Hainan & Germany (plus hovered hub) — zero clutter!
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      for (const { hub, x, y } of nextVisible) {
        if (!hub.anchor && activeHoverId !== hub.id) continue;

        const label = hub.code;
        const textW = ctx.measureText(label).width;
        const padX = 6;
        const boxH = 17;
        // Place Germany label slightly above-left and Hainan slightly right so they feel balanced
        const lx = hub.id === 'GERMANY' ? x - textW - padX * 2 - 8 : x + 9;
        const ly = y - boxH / 2;

        ctx.save();
        ctx.fillStyle = isDark ? 'rgba(11, 15, 25, 0.88)' : 'rgba(255, 255, 255, 0.92)';
        ctx.strokeStyle = hub.anchor
          ? isDark
            ? 'rgba(52, 211, 153, 0.55)'
            : 'rgba(5, 150, 105, 0.45)'
          : isDark
            ? 'rgba(251, 191, 36, 0.55)'
            : 'rgba(217, 119, 6, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(lx, ly, textW + padX * 2, boxH, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = hub.anchor
          ? isDark
            ? '#6ee7b7'
            : '#047857'
          : isDark
            ? '#fde68a'
            : '#b45309';
        ctx.fillText(label, lx + padX, y + 3.6);
        ctx.restore();
      }

      ctx.restore();
    };

    // Smooth camera oscillation keeping BOTH Hainan & Germany prominently in view!
    const timer = d3.timer((elapsed) => {
      const now = performance.now();
      if (!isDraggingRef.current && !hoveredIdRef.current && now - userDraggedAtRef.current > 2200) {
        // Gently breathe around Eurasia [-60, -34] (+/- 18 deg lon, +/- 4 deg lat)
        const targetLon = baseCenterRef.current[0] + Math.sin(elapsed / 5200) * 18;
        const targetLat = baseCenterRef.current[1] + Math.cos(elapsed / 6800) * 4.5;
        rotationRef.current = [
          rotationRef.current[0] + (targetLon - rotationRef.current[0]) * 0.03,
          rotationRef.current[1] + (targetLat - rotationRef.current[1]) * 0.03,
          0,
        ];
      }
      renderFrame(elapsed);
    });

    // Interactive 360-degree Drag-to-Rotate
    const sel = d3.select(canvas);
    const dragBehavior = d3
      .drag<HTMLCanvasElement, unknown>()
      .on('start', () => {
        isDraggingRef.current = true;
        setHoveredHub(null);
      })
      .on('drag', (event) => {
        const sensitivity = 0.34;
        const nextLambda = rotationRef.current[0] + event.dx * sensitivity;
        const nextPhi = Math.max(
          -62,
          Math.min(62, rotationRef.current[1] - event.dy * sensitivity),
        );
        rotationRef.current = [nextLambda, nextPhi, 0];
      })
      .on('end', () => {
        isDraggingRef.current = false;
        userDraggedAtRef.current = performance.now();
      });

    sel.call(dragBehavior);

    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      let closest: GlobeHub | null = null;
      let minD = 18;
      for (const item of visibleProjectedHubs) {
        const d = Math.hypot(mx - item.x, my - item.y);
        if (d < minD) {
          minD = d;
          closest = item.hub;
        }
      }
      setHoveredHub((prev) => (prev?.id === closest?.id ? prev : closest));
    };

    const handleMouseLeave = () => setHoveredHub(null);

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      timer.stop();
      sel.on('.drag', null);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [dimensions.width, theme]);

  return (
    <div
      ref={containerRef}
      className="relative h-[390px] w-full overflow-hidden rounded-2xl border border-rule bg-paper-elevated/85 shadow-panel backdrop-blur-xs"
    >
      <canvas
        ref={canvasRef}
        style={{ width: `${dimensions.width}px`, height: '390px' }}
        className="block cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D Globe centered on Hainan and Germany with dynamic trade arcs"
      />

      {hoveredHub && (
        <div className="pointer-events-none absolute left-3.5 top-3.5 z-20 max-w-[270px] rounded-lg border border-rule bg-paper-elevated/95 px-3 py-2 text-xs shadow-lg backdrop-blur-xs">
          <p className="font-mono text-[11px] font-bold text-ink">{hoveredHub.name}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">{hoveredHub.role}</p>
        </div>
      )}
    </div>
  );
}
