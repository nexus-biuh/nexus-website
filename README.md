# Nexus Data Lab — Web Platform & Interactive Research Workbench

Interdisciplinary university research portal and **D3.js v7** interactive empirical workbench built with **React 19**, **TypeScript (strict)**, **Vite**, **Tailwind CSS**, **KaTeX**, **Zod**, and **Cloudflare Pages Functions**.

## Quick Start

```bash
npm install
npm run dev
```

## Production Build & Strict Typecheck

```bash
npm run typecheck
npm run build
```

## Architecture Highlights

- **Zero-Downtime Hybrid Lab Endpoints (`src/hooks/useLabEndpoint.ts`):** Pings `GET /api/v1/health` through `/functions/api/proxy.ts` (Cloudflare Pages Function) to self-hosted compute servers over Cloudflare Tunnels (`https://api.nexusdatalab.org`), automatically falling back to Zod-validated JSON snapshots in `public/fallback-data/` when tunnels sleep.
- **Three Interactive D3.js v7 Workbenches (`/laboratory`):**
  1. `/laboratory/trade-explorer` — Bilateral CIF vs. Mirror FOB dual-series line + 95% confidence band chart with D3 brush zoom timeline and synchronized Top-8 partner share bars.
  2. `/laboratory/network-shock` — Force-directed global production network sized by Brandes Betweenness Centrality with drag-and-pin physics, live HHI recalculation, and 2-hop shock propagation.
  3. `/laboratory/hs-classifier` — WCO HS8 semantic nomenclature classifier paired with a D3 Tukey box-and-jitter unit-price outlier auditor.
- **Git-Backed Student Publishing (`src/content/` & `src/data/`):** Add `.md` articles with YAML frontmatter in `src/content/methods/` or `src/content/blog/`, or append typed records in `src/data/`, with zero React component rewrites.

