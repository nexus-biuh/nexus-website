---
id: method-did-event-study-comex
slug: did-event-study-tariff-and-disaster-shocks
title: "Difference-in-Differences (DiD) & Dynamic Event Studies for Tariff and Supply-Chain Shocks"
subtitle: Designing credible cross-country control groups, testing parallel pre-trends, and estimating dynamic treatment effects on UN Comex panels
publishedAt: 2026-11-06
readingTimeMinutes: 12
difficulty: Intermediate
track: Econometrics & Economics
languages: [Python, R, SQL]
authorNames: [Guilherme Viegas, Ruilang CAI, Yang SHI, Zihao XU]
authorIds: [guilherme-viegas, ruilang-cai, yang-shi, zihao-xu]
authorRoles: [Lab Lead — BiUH, Bachelor Researcher — BiUH, Bachelor Researcher — BiUH, Bachelor Researcher — BiUH]
summary: Econometric workflow for estimating causal effects of bilateral tariff tranches and natural-disaster shocks across product categories using high-dimensional fixed effects and Poisson Pseudo-Maximum Likelihood (PPML).
reproducibilityRepo: https://github.com/nexus-biuh
featured: true
---

## Causal Identification in Bilateral Trade Panels

Several ongoing projects in our **BiUH Study Group** evaluate how exogenous or policy-driven shocks reshape international trade flows in **UN Comtrade (Comex)**—such as **US bilateral tariff shocks on Chinese exports** and **natural disasters hitting global supply chains across product categories**.

Simple before-versus-after comparisons confound shock impacts with global demand cycles, exchange-rate swings, or product-specific secular trends (such as rapid EV adoption). To isolate causal effects, we combine **high-dimensional fixed effects** with **cross-country and cross-product control groups**.

## Dynamic Event-Study Specification

Let $Y_{ipct}$ denote exports from origin $i$ in HS6 product $p$ to destination market $c$ at time $t$. Using $t = -1$ (the period immediately preceding a tariff or disaster shock) as the omitted baseline, the dynamic event-study model estimates lead and lag parameters $\beta_\tau$:

$$
\ln Y_{ipct} = \alpha_{ipc} + \gamma_{pct} + \lambda_{ict} + \sum_{\tau = -K, \, \tau \neq -1}^{L} \beta_{\tau} \left(\text{Shock}_{ipc} \times \mathbf{1}\{t - E_{ipc} = \tau\}\right) + \varepsilon_{ipct}
$$

- **Pre-treatment leads ($\tau < -1$):** Test the **parallel pre-trends** assumption ($\hat{\beta}_\tau \approx 0$ prior to shock onset $E_{ipc}$).
- **Post-treatment lags ($\tau \ge 0$):** Trace whether trade contraction is immediate, persistent, or offset over time via supplier switching and third-market deflection.
- **Cluster-robust inference:** Standard errors are two-way clustered at the product ($p$) and partner-country ($c$) levels.

## Accounting for Zero Trade Flows with Gravity PPML

Because fine-grained HS6 bilateral panels contain frequent zero flows (especially when suppliers exit or enter), estimating $\ln(Y_{ipct})$ via OLS drops zeros and introduces Jensen's inequality bias under heteroskedasticity. Following Silva & Tenreyro (2006), we benchmark log-linear fixed effects against **Poisson Pseudo-Maximum Likelihood (PPML)**:

$$
Y_{ipct} = \exp\!\left( \alpha_{ipc} + \gamma_{pct} + \delta \, \text{TariffOrDisaster}_{ipct} \right) + u_{ipct}
$$

### Estimation in R (`fixest`) with High-Dimensional Fixed Effects

```r
library(fixest)
library(arrow)

panel <- read_parquet("data/comex_did_panel.parquet")

# Dynamic Event-Study with Product-Destination & Product-Time Fixed Effects
est_did <- feols(
  log(export_fob_usd) ~ i(rel_quarter, treated_group, ref = -1) |
    hs6_partner + hs6_quarter,
  data    = panel,
  cluster = ~ hs6_harmonized + partner_iso3
)

# PPML Robustness Including Zero Bilateral Trade Cells
est_ppml <- fepois(
  export_fob_usd ~ i(rel_quarter, treated_group, ref = -1) |
    hs6_partner + hs6_quarter,
  data    = panel,
  cluster = ~ hs6_harmonized + partner_iso3
)

etable(est_did, est_ppml)
```

### Preparing Staggered Cohort Windows in Python

When shocks occur at different dates across countries or tariff waves (e.g., 2018 List 1–3 vs. 2019 List 4A, or staggered typhoons and earthquakes in EM-DAT), stacking clean control windows avoids forbidden "already-treated" comparisons:

```python
import duckdb

con = duckdb.connect()
stacked_cohorts = con.execute("""
    SELECT
        c.cohort_id,
        p.period_idx - c.event_period_idx AS rel_quarter,
        p.exporter_iso3,
        p.importer_iso3,
        p.hs6_harmonized,
        p.export_fob_usd,
        CASE WHEN p.importer_iso3 = c.shocked_market THEN 1 ELSE 0 END AS treated_group
    FROM read_parquet('data/un_comex_quarterly.parquet') AS p
    INNER JOIN read_parquet('data/shock_events.parquet') AS c
        ON p.hs6_harmonized = c.hs6_harmonized
       AND p.period_idx BETWEEN c.event_period_idx - 6 AND c.event_period_idx + 8
    WHERE p.importer_iso3 = c.shocked_market
       OR p.importer_iso3 IN (SELECT iso3 FROM never_treated_controls)
""").df()
```
