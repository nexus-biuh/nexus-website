---
id: blog-cloudflare-tunnels-gpu
slug: interactive-d3-workbenches-cloudflare-tunnels-biuh
title: "Connecting Lab ML & DuckDB Servers to Interactive D3.js Workbenches via Cloudflare Tunnels"
subtitle: How we pair reproducible Econometrics, Neural Network inference, and zero-downtime JSON snapshots for study-group demos
publishedAt: 2026-11-26
category: Infrastructure & ML Tooling
readingTimeMinutes: 7
authorName: Guilherme Viegas
authorMemberId: guilherme-viegas
authorRole: Lab Lead — Nexus Data Lab (BiUH)
excerpt: Why our BiUH study group pairs Git-backed static pages on Cloudflare Pages with outbound cloudflared tunnels to local Python/DuckDB/PyTorch servers—ensuring interactive D3 visualizations never break during seminars.
tags: [Cloudflare Tunnels, D3.js, DuckDB, Neural Networks, Reproducibility]
featured: false
---

## Bringing Econometric & ML Models Into the Browser

Static PDF tables only show a single slice of an empirical dataset. In **Nexus Data Lab**, we want students and readers to interact directly with **UN Comtrade (Comex)** series—brushing across tariff and pandemic windows, testing 60% export drops on semiconductor choke points, or auditing HS8 neural classification probabilities in real time using **D3.js**.

At the same time, university networks rightly restrict inbound firewall ports, and local lab compute nodes running `FastAPI`, `DuckDB`, `PyTorch`, and `Ollama` do not need to burn power 24/7.

## Hybrid Edge Proxy + Verified Snapshot Architecture

Our platform combines two layers so classroom discussions and public demos stay fast and resilient:

```python
from fastapi import FastAPI
import time

app = FastAPI(title="Nexus BiUH Compute Node", docs_url=None, redoc_url=None)
BOOT_TS = time.time()

@app.get("/api/v1/health")
async def health_check(service: str = "comex-duckdb") -> dict[str, object]:
    return {
        "status": "online",
        "service": service,
        "uptime_seconds": round(time.time() - BOOT_TS, 1),
    }
```

1. **Zero-Trust Outbound Tunnel:** When our lab server is active, `/functions/api/proxy.ts` routes validated API calls over a Cloudflare Tunnel with CORS and rate-limiting handled automatically at the edge.
2. **Automatic Snapshot Resilience:** Whenever the compute workstation is offline, `useLabEndpoint` detects the health timeout within 2.4 seconds and switches seamlessly to Zod-validated UN Comex JSON snapshots in `/public/fallback-data/`—keeping every D3 chart 100% interactive.
