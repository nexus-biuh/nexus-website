---
id: method-neural-ml-comex
slug: neural-embeddings-and-safe-llms-comex
title: Neural Embeddings, Machine Learning & Safe Local LLMs for UN Comex Analytics
subtitle: Combining dense transformer representations for HS product classification with AST-verified read-only SQL pipelines
publishedAt: 2026-11-21
readingTimeMinutes: 11
difficulty: Advanced
track: ML, Neural Nets & AI
languages: [Python, PyTorch, DuckDB, SQL]
authorNames: [Guilherme Viegas]
authorIds: [guilherme-viegas]
authorRoles: [Lab Lead — Nexus Data Lab (BiUH)]
summary: How our study group applies neural network embeddings, temperature-scaled softmax calibration, and sandboxed local LLMs to classify noisy trade descriptions and query multi-million-row UN Comex tables safely.
reproducibilityRepo: https://github.com/nexus-biuh
featured: false
---

## Machine Learning & Neural Networks Meet International Trade Data

Beyond classical econometrics, our BiUH study group explores how **Machine Learning, Neural Networks, and Artificial Intelligence** unlock unstructured dimensions of international trade and supply chains:

1. **Semantic Nomenclature Mapping:** Matching free-text commercial product descriptions (e.g., *"AI neural accelerator module with HBM3"* or *"battery-grade lithium carbonate powder"*) to standardized 6-digit and 8-digit Harmonized System codes.
2. **Anomaly & Valuation Auditing:** Flagging customs unit-price outliers relative to partner quartile distributions.
3. **Natural-Language Analytical Querying:** Allowing researchers to query large **UN Comtrade (Comex)** Parquet catalogs via local LLMs without risking database corruption.

## Contrastive Neural Embeddings & Calibrated Softmax

Given an input description $x$ and candidate WCO tariff schedule descriptions $\{d_1, \dots, d_K\}$, a bi-encoder neural network $f_\theta(\cdot)$ maps texts onto unit-norm vectors on the hypersphere $\mathbb{S}^{D-1}$. Temperature-scaled cosine logits produce calibrated class probabilities:

$$
P(y = k \mid x) = \frac{\exp\!\left( \dfrac{f_\theta(x)^\top f_\theta(d_k)}{\tau} \right)}{\sum_{j=1}^{K} \exp\!\left( \dfrac{f_\theta(x)^\top f_\theta(d_j)}{\tau} \right)}, \qquad \|f_\theta(\cdot)\|_2 = 1
$$

Tuning temperature $\tau > 0$ on held-out customs rulings prevents overconfident softmax predictions when a product spans multiple candidate chapters:

```python
import torch
import torch.nn.functional as F

def rank_hs_candidates(
    query_vec: torch.Tensor,      # shape: (1, D)
    catalog_vecs: torch.Tensor,   # shape: (K, D)
    temperature: float = 0.07,
    top_k: int = 5,
) -> tuple[torch.Tensor, torch.Tensor]:
    """
    Computes L2-normalized cosine similarity and calibrated top-k HS probabilities.
    """
    q_norm = F.normalize(query_vec, p=2, dim=-1)
    c_norm = F.normalize(catalog_vecs, p=2, dim=-1)

    logits = (q_norm @ c_norm.T).squeeze(0) / temperature
    probs = F.softmax(logits, dim=-1)
    return torch.topk(probs, k=min(top_k, probs.numel()))
```

## Guardrailing Local LLM Text-to-SQL over DuckDB

When connecting a local open-weight LLM (via Ollama) to our **UN Comex** DuckDB catalog, regex keyword filters are insufficient. We validate generated SQL through `sqlglot` AST inspection and lock DuckDB into an external-access-disabled read-only session:

```python
import duckdb
import sqlglot
from sqlglot import exp

ALLOWED_VIEWS = {"un_comex_core_v", "tariff_did_v", "emdat_disaster_v"}

def verify_and_run_comex_sql(db_path: str, candidate_sql: str):
    parsed = sqlglot.parse(candidate_sql, read="duckdb")
    if len(parsed) != 1 or not isinstance(parsed[0], exp.Select):
        raise ValueError("Only a single read-only SELECT statement is allowed.")

    tree = parsed[0]
    cte_aliases = {c.alias_or_name.lower() for c in tree.find_all(exp.CTE)}
    for tbl in tree.find_all(exp.Table):
        if tbl.name.lower() not in ALLOWED_VIEWS and tbl.name.lower() not in cte_aliases:
            raise ValueError(f"Disallowed table reference: {tbl.name}")

    safe_sql = tree.limit(500).sql(dialect="duckdb")

    con = duckdb.connect(database=db_path, read_only=True)
    con.execute("SET threads = 2; SET memory_limit = '512MB';")
    con.execute("SET enable_external_access = false; SET lock_configuration = true;")
    return con.execute(safe_sql).df()
```
