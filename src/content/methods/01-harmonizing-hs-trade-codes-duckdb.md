---
id: method-hs-harmonization
slug: harmonizing-un-comex-hs-codes-duckdb
title: Harmonizing UN Comtrade (Comex) Multi-Revision HS Codes (HS2012 to HS2022) in Python & DuckDB
subtitle: Building consistent longitudinal bilateral trade panels for critical minerals and AI compute hardware without nomenclature breaks
publishedAt: 2026-10-18
readingTimeMinutes: 10
difficulty: Intermediate
track: Supply Chains & Comex
languages: [Python, DuckDB, SQL]
authorNames: [Guilherme Viegas, Xuzhou HUO, Jinghan YANG]
authorIds: [guilherme-viegas, xuzhou-huo, jinghan-yang]
authorRoles: [Lab Lead — BiUH, Bachelor Researcher — BiUH, Bachelor Researcher — BiUH]
summary: Our core study-group data engineering workflow for reconciling 1:N splits and M:N merges across UN Comtrade (Comex) Harmonized System revisions while preserving bilateral trade value conservation.
reproducibilityRepo: https://github.com/nexus-biuh
featured: true
---

## Why Raw UN Comtrade (Comex) Panels Break Across Revisions

The **United Nations International Commerce (UN Comtrade / Comex)** database is the empirical backbone of our study group at **BiUH**. However, every five years the World Customs Organization (WCO) updates the 6-digit Harmonized System (HS) schedule—introducing major splits and reclassifications in **battery-critical minerals** (Chapters 28 & 85) and **semiconductors / AI computing hardware** (Chapters 84 & 85).

If a researcher naively joins raw trade records onto a $1:N$ concordance table without transition weights, bilateral trade values are multiplied across target codes:

$$
\sum_{p' \in \mathcal{T}(p)} V_{ijt, p'}^{\text{naive}} = |\mathcal{T}(p)| \cdot V_{ijt, p} > V_{ijt, p} \quad \text{whenever } |\mathcal{T}(p)| > 1
$$

To preserve **strict dollar and physical-weight conservation** across 2012–2024 panels, we apply two complementary methods:

1. **Pierce-Schott Synthetic Product Families:** Group connected components of the bipartite revision graph $G = (V_{\text{orig}}, V_{\text{target}}, E)$ into time-invariant cluster IDs.
2. **Weighted Apportionment in DuckDB:** Allocate $1:N$ transitions onto HS2022 codes using unit-sum transition weights $\sum_{p'} \omega_{p \to p'} = 1$.

## Extracting Time-Invariant Families in Python

```python
import duckdb
import networkx as nx
import pandas as pd

def build_comex_hs_families(concordance_parquet: str) -> pd.DataFrame:
    """
    Constructs connected-component product families across HS2012 -> HS2017 -> HS2022
    so dynamic import-sourcing and HHI series remain free of artificial breaks.
    """
    con = duckdb.connect()
    edges = con.execute(f"""
        SELECT DISTINCT
            src_revision || ':' || lpad(src_hs6, 6, '0') AS u,
            dst_revision || ':' || lpad(dst_hs6, 6, '0') AS v
        FROM read_parquet('{concordance_parquet}')
    """).df()

    graph = nx.from_pandas_edgelist(edges, source="u", target="v")
    rows: list[dict[str, str]] = []

    for idx, comp in enumerate(sorted(nx.connected_components(graph), key=len, reverse=True)):
        hs22_codes = sorted(n.split(":")[1] for n in comp if n.startswith("H6:"))
        anchor = hs22_codes[0] if hs22_codes else f"{idx:06d}"
        family_id = f"COMEX_{anchor[:4]}_{idx:04d}"

        for node in comp:
            rev, code = node.split(":")
            rows.append({
                "revision": rev,
                "hs6_raw": code,
                "family_id": family_id,
                "anchor_hs2022": anchor,
            })

    return pd.DataFrame.from_records(rows)
```

## Out-of-Core Harmonization & Dynamic HHI in DuckDB

Using **DuckDB**, bachelor researchers can aggregate tens of millions of UN Comex rows on a standard laptop in seconds and compute dynamic supplier Herfindahl-Hirschman Indices ($\text{HHI}_{ipt} = \sum_j s_{ijpt}^2$):

```sql
WITH weighted_map AS (
    SELECT
        src_revision,
        src_hs6,
        dst_hs6 AS hs6_2022,
        weight / SUM(weight) OVER (PARTITION BY src_revision, src_hs6) AS norm_w
    FROM read_parquet('data/unsd_concordance_weights.parquet')
),
bilateral_panel AS (
    SELECT
        f.year,
        f.reporter_iso3,
        f.partner_iso3,
        m.hs6_2022,
        SUM(f.import_cif_usd * m.norm_w) AS cif_usd
    FROM read_parquet('data/un_comex_raw_*.parquet') AS f
    INNER JOIN weighted_map AS m
        ON f.nomenclature = m.src_revision
       AND f.cmd_code     = m.src_hs6
    WHERE m.hs6_2022 IN ('283691', '850760', '854231')
    GROUP BY 1, 2, 3, 4
),
shares AS (
    SELECT
        *,
        cif_usd / NULLIF(SUM(cif_usd) OVER (PARTITION BY year, reporter_iso3, hs6_2022), 0) AS s_ijpt
    FROM bilateral_panel
)
SELECT
    year,
    reporter_iso3,
    hs6_2022,
    ROUND(SUM(POWER(s_ijpt * 100.0, 2)), 1) AS import_hhi_10k,
    COUNT(DISTINCT partner_iso3) AS active_suppliers
FROM shares
GROUP BY 1, 2, 3
ORDER BY hs6_2022, reporter_iso3, year;
```

## Auditing CIF vs. FOB Mirror Asymmetries

Before running downstream econometric or network models, we compare importer CIF declarations $M_{ijpt}^{\text{CIF}}$ against partner FOB mirror exports $X_{jipt}^{\text{FOB}}$—crucial when studying transshipment hubs and export-controlled semiconductor corridors:

$$
\Delta_{ijpt}^{\text{mirror}} = \ln\!\left(M_{ijpt}^{\text{CIF}}\right) - \ln\!\left(X_{jipt}^{\text{FOB}}\right)
$$
