import type { DatasetEntry } from '../types';

export const DATASETS: DatasetEntry[] = [
  {
    id: 'ds-un-comex-core',
    slug: 'un-comtrade-comex-harmonized-merchandise-flows',
    title: 'United Nations International Commerce (UN Comtrade / Comex) Harmonized Panel',
    shortCode: 'UN-COMEX-CORE',
    stageBadge: 'Core Study Group Dataset',
    track: 'Supply Chains & Comex',
    sourceOrganization: 'United Nations Statistics Division (UN Comtrade) + UNCTAD HS Concordances',
    temporalCoverage: '2012–2025 (Annual & Monthly Bilateral Merchandise Trade Cross-Sections)',
    granularity: 'Reporter ISO3 × Partner ISO3 × Harmonized HS6 (HS2012–HS2022) & BEC Categories',
    updateFrequency: 'Monthly / Semester Compaction (DuckDB Parquet)',
    format: 'Parquet',
    rowCount: '42,500,000+ harmonized rows',
    compressedSize: '1.15 GB (Zstandard Parquet)',
    license: 'UN Comtrade Academic & Research Terms (Attribution to UNSD)',
    summary:
      'The foundational empirical dataset of our BiUH study group. Harmonizes bilateral import (CIF), export (FOB), net weight, quantity, and mirror-trade series across processed battery-critical minerals, advanced AI compute hardware, tariff-exposed manufacturing sectors, and Broad Economic Categories (BEC).',
    harmonizationNotes:
      'Reconciles HS2012, HS2017, and HS2022 nomenclature revisions via graph connected components and flags CIF/FOB mirror discrepancies across major maritime and air-cargo transshipment hubs.',
    maintainers: ['Guilherme Viegas', 'Xuzhou HUO', 'Ruilang CAI', 'Jinghan YANG', 'Yang SHI', 'Zihao XU'],
    schema: [
      { name: 'period', type: 'INTEGER', nullable: false, description: 'Reporting year or YYYYMM period', example: '2024' },
      { name: 'reporter_iso3', type: 'VARCHAR(3)', nullable: false, description: 'ISO-3166 alpha-3 declaring economy', example: 'CHN' },
      { name: 'partner_iso3', type: 'VARCHAR(3)', nullable: false, description: 'ISO-3166 alpha-3 partner economy', example: 'CHL' },
      { name: 'hs6_harmonized', type: 'VARCHAR(6)', nullable: false, description: 'Harmonized 6-digit HS code', example: '283691' },
      { name: 'bec_category', type: 'VARCHAR(16)', nullable: true, description: 'UN Broad Economic Category (Primary / Intermediate / Capital)', example: 'INTERMEDIATE' },
      { name: 'import_cif_usd', type: 'DOUBLE', nullable: true, description: 'Declared CIF import value (USD)', example: '384210500.0' },
      { name: 'export_fob_usd', type: 'DOUBLE', nullable: true, description: 'Declared FOB export value (USD)', example: '361904200.0' },
      { name: 'mirror_fob_usd', type: 'DOUBLE', nullable: true, description: 'Partner mirror declaration (USD)', example: '368112000.0' },
      { name: 'net_weight_kg', type: 'DOUBLE', nullable: true, description: 'Physical net weight in kilograms', example: '26490000.0' },
    ],
    duckdbSnippet: `INSTALL httpfs; LOAD httpfs;

-- Query dynamic partner shares & HHI on UN Comex critical mineral / compute codes
SELECT
  period,
  hs6_harmonized,
  partner_iso3,
  ROUND(SUM(import_cif_usd) / 1e6, 2) AS import_musd,
  ROUND(100.0 * SUM(import_cif_usd) / SUM(SUM(import_cif_usd)) OVER (PARTITION BY period, hs6_harmonized), 2) AS share_pct
FROM read_parquet('data/un_comex_biuh_harmonized.parquet')
WHERE reporter_iso3 = 'CHN'
  AND hs6_harmonized IN ('283691', '854231')
  AND period BETWEEN 2018 AND 2024
GROUP BY 1, 2, 3
ORDER BY period DESC, import_musd DESC;`,
    apiCurlSnippet: `curl -s "https://api.nexusdatalab.org/api/v1/trade/flow" \\
  -H "Content-Type: application/json" \\
  -d '{"hs_code":"854231","reporter_iso":"CHN","partner_iso":"ALL","include_mirror_discrepancy":true}'`,
  },
  {
    id: 'ds-tariffs-did-panel',
    slug: 'bilateral-tariff-shocks-wits-did-crosswalk',
    title: 'Bilateral Tariff Shocks & WTO/WITS Control-Group Panel',
    shortCode: 'NEXUS-TARIFF-DID',
    stageBadge: 'Expansion Dataset',
    track: 'Econometrics & Economics',
    sourceOrganization: 'World Bank WITS + UNCTAD TRAINS + USITC / Section 301 Tariff Lists',
    temporalCoverage: '2014–2025 (Product-Quarter & Annual Effective Tariff Schedules)',
    granularity: 'Exporter ISO3 × Importer ISO3 × HS6 × Tariff Wave Cohort',
    updateFrequency: 'Semi-Annual',
    format: 'Parquet',
    rowCount: '19,400,000 rows',
    compressedSize: '430 MB (Parquet)',
    license: 'Academic Research Use (World Bank WITS / UNCTAD Attribution)',
    summary:
      'Expansion dataset paired with UN Comex to support Difference-in-Differences (DiD) and event-study research (including Ruilang CAI’s ongoing study) on how US tariff tranches affected Chinese export performance relative to non-targeted cross-country control groups.',
    harmonizationNotes:
      'Maps statutory Section 301 Lists 1–4A HS8 lines onto harmonized HS6 product cohorts with exact implementation dates and MFN/preferential baseline rates.',
    maintainers: ['Ruilang CAI', 'Guilherme Viegas'],
    schema: [
      { name: 'year_quarter', type: 'VARCHAR(7)', nullable: false, description: 'Calendar quarter identifier', example: '2019-Q3' },
      { name: 'exporter_iso3', type: 'VARCHAR(3)', nullable: false, description: 'Origin exporting country', example: 'CHN' },
      { name: 'importer_iso3', type: 'VARCHAR(3)', nullable: false, description: 'Destination market (USA or Control)', example: 'USA' },
      { name: 'hs6_harmonized', type: 'VARCHAR(6)', nullable: false, description: 'Harmonized 6-digit product code', example: '850760' },
      { name: 'mfn_tariff_pct', type: 'DOUBLE', nullable: false, description: 'Baseline MFN applied tariff (%)', example: '3.4' },
      { name: 'additional_tariff_pct', type: 'DOUBLE', nullable: false, description: 'Surcharge / Section 301 tariff shock (%)', example: '25.0' },
      { name: 'treated_cohort', type: 'VARCHAR(16)', nullable: false, description: 'DiD treatment wave assignment', example: 'LIST_3_2018Q4' },
    ],
    duckdbSnippet: `SELECT
  treated_cohort,
  year_quarter,
  ROUND(AVG(mfn_tariff_pct + additional_tariff_pct), 2) AS avg_effective_tariff_pct,
  COUNT(DISTINCT hs6_harmonized) AS affected_hs6_products
FROM read_parquet('data/nexus_tariff_did_panel.parquet')
WHERE exporter_iso3 = 'CHN' AND importer_iso3 = 'USA'
GROUP BY 1, 2
ORDER BY year_quarter DESC;`,
    apiCurlSnippet: `curl -s "https://api.nexusdatalab.org/api/v1/trade/flow" \\
  -H "Content-Type: application/json" \\
  -d '{"hs_code":"850760","reporter_iso":"USA","partner_iso":"CHN"}'`,
  },
  {
    id: 'ds-emdat-disasters-comex',
    slug: 'em-dat-natural-disasters-supply-chain-crosswalk',
    title: 'EM-DAT Global Natural Disasters × UN Comex Product Category Crosswalk',
    shortCode: 'NEXUS-DISASTER-SC',
    stageBadge: 'Expansion Dataset',
    track: 'Data Science & Engineering',
    sourceOrganization: 'CRED EM-DAT International Disaster Database + UN BEC v5 Classification',
    temporalCoverage: '2010–2025 (Geocoded Disaster Shocks Matched to Monthly Trade Flows)',
    granularity: 'Country ISO3 × Month × Disaster Type × Product Category (BEC / Tech Tier)',
    updateFrequency: 'Quarterly',
    format: 'CSV',
    rowCount: '94,200 country-month-hazard records',
    compressedSize: '38 MB (UTF-8 CSV & Parquet mirror)',
    license: 'CRED EM-DAT Academic Non-Commercial Terms',
    summary:
      'Multi-dataset expansion linking meteorological, hydrological, and geophysical natural disasters to UN Comtrade (Comex) export/import flows across distinct product categories—powering Yang SHI and Zihao XU’s joint ongoing supply chain vulnerability project.',
    harmonizationNotes:
      'Normalizes disaster onset dates, affected population/damage intensity, and maps HS6 headings into primary agricultural goods, processed industrial supplies, and complex electronics/machinery.',
    maintainers: ['Yang SHI', 'Zihao XU', 'Guilherme Viegas'],
    schema: [
      { name: 'event_id', type: 'VARCHAR(20)', nullable: false, description: 'EM-DAT harmonized disaster identifier', example: '2023-0412-JPN' },
      { name: 'event_month', type: 'DATE', nullable: false, description: 'Month of disaster onset', example: '2024-01-01' },
      { name: 'iso3', type: 'VARCHAR(3)', nullable: false, description: 'Affected country code', example: 'JPN' },
      { name: 'disaster_subgroup', type: 'VARCHAR(32)', nullable: false, description: 'Climatological / Geophysical / Hydrological', example: 'Geophysical (Earthquake)' },
      { name: 'product_category', type: 'VARCHAR(32)', nullable: false, description: 'Aggregated supply chain tier', example: 'Electronics & Precision Capital' },
      { name: 'intensity_score', type: 'DOUBLE', nullable: false, description: 'Standardized physical/economic severity [0, 1]', example: '0.72' },
    ],
    duckdbSnippet: `SELECT
  disaster_subgroup,
  product_category,
  COUNT(DISTINCT event_id) AS events_n,
  ROUND(AVG(intensity_score), 3) AS mean_severity
FROM read_csv_auto('data/emdat_comex_product_crosswalk.csv')
GROUP BY 1, 2
ORDER BY events_n DESC;`,
    apiCurlSnippet: `curl -s "https://api.nexusdatalab.org/api/v1/network/shock" \\
  -H "Content-Type: application/json" \\
  -d '{"shock_node_id":"JPN","export_drop_pct":45}'`,
  },
  {
    id: 'ds-critical-minerals-compute-registry',
    slug: 'critical-minerals-and-ai-compute-chokepoint-taxonomy',
    title: 'Processed Battery-Critical Minerals & AI Compute Chokepoint Taxonomy',
    shortCode: 'NEXUS-STRATEGIC-HS',
    stageBadge: 'Expansion Dataset',
    track: 'ML, Neural Nets & AI',
    sourceOrganization: 'USGS Mineral Commodity Summaries + IEA Critical Minerals + BIS / WCO HS2022',
    temporalCoverage: '2012–2025 (Product Stage Mapping & Semiconductor Control Tiers)',
    granularity: '6-Digit / 8-Digit HS Code × Value-Chain Stage (Raw Ore → Refined Chemical → Cell / Wafer → AI Module)',
    updateFrequency: 'Semester',
    format: 'Parquet',
    rowCount: '1,840 annotated strategic tariff lines + neural embeddings',
    compressedSize: '64 MB (Parquet with float32 dense vectors)',
    license: 'CC BY 4.0',
    summary:
      'Curated taxonomy and dense neural text embeddings mapping UN Comex codes across battery-critical mineral processing stages (supporting Xuzhou HUO’s research) and AI compute / semiconductor manufacturing choke points (supporting Jinghan YANG’s research and our Neural HS Classifier).',
    harmonizationNotes:
      'Separates unprocessed ores (Chapter 26) from refined battery chemicals (Chapter 28/38) and distinguishes commodity memory ICs from advanced logic/AI compute modules and lithography subsystems.',
    maintainers: ['Xuzhou HUO', 'Jinghan YANG', 'Guilherme Viegas'],
    schema: [
      { name: 'hs6_code', type: 'VARCHAR(6)', nullable: false, description: 'Harmonized HS6 subheading', example: '283691' },
      { name: 'domain_cluster', type: 'VARCHAR(32)', nullable: false, description: 'Critical Minerals or Advanced Compute', example: 'Battery-Critical Minerals' },
      { name: 'value_chain_stage', type: 'VARCHAR(32)', nullable: false, description: 'Upstream / Midstream Processed / Downstream', example: 'Midstream Refined Chemical' },
      { name: 'material_or_tech', type: 'VARCHAR(32)', nullable: false, description: 'Core element or compute subsystem', example: 'Lithium Carbonate (Li2CO3)' },
      { name: 'global_top3_share_pct', type: 'DOUBLE', nullable: false, description: 'Top-3 exporter share in UN Comex (%)', example: '86.4' },
      { name: 'embedding_vec', type: 'FLOAT[384]', nullable: false, description: 'Neural semantic vector of WCO schedule description', example: '[0.041, -0.118, ...]' },
    ],
    duckdbSnippet: `SELECT
  domain_cluster,
  value_chain_stage,
  COUNT(*) AS hs6_count,
  ROUND(AVG(global_top3_share_pct), 1) AS avg_top3_concentration_pct
FROM read_parquet('data/strategic_minerals_compute_taxonomy.parquet')
GROUP BY 1, 2
ORDER BY avg_top3_concentration_pct DESC;`,
    apiCurlSnippet: `curl -s "https://api.nexusdatalab.org/api/v1/hs/classify" \\
  -H "Content-Type: application/json" \\
  -d '{"description":"Refined battery-grade lithium carbonate powder","declared_unit_price_usd":14200}'`,
  },
];
