import { ENDPOINT_CONTRACTS } from '../config/endpoints';
import type { LabAppRegistryItem } from '../types';

export const LAB_APPS: LabAppRegistryItem[] = [
  {
    id: 'app-trade-explorer',
    slug: 'trade-explorer',
    title: 'UN Comex Bilateral Trade & Strategic Goods Explorer',
    shortTitle: 'UN Comex Explorer',
    category: 'Supply Chains & Comex',
    summary:
      'Interactive UN Comtrade (Comex) quarterly bilateral workbench tracking AI processors (HS 854231), battery-grade lithium carbonate (HS 283691), and Li-ion battery packs (HS 850760) across China, the US, and Europe—with CIF/FOB mirror discrepancies and brush-filtered partner shares.',
    methodologyNote:
      'Built on harmonized UN Comtrade (Comex) bilateral panels supporting our BiUH studies on critical minerals, tariff shocks, and advanced compute.',
    authors: ['Guilherme Viegas', 'Xuzhou HUO', 'Ruilang CAI', 'Jinghan YANG'],
    stackTags: ['UN Comtrade (Comex)', 'DuckDB 1.1', 'D3 Brush & Dual-Line', 'Mirror Audit'],
    defaultSimulatedStatus: 'LIVE ENDPOINT',
    contract: ENDPOINT_CONTRACTS['trade-explorer'],
  },
  {
    id: 'app-network-shock',
    slug: 'network-shock',
    title: 'Supply Chain Chokepoint, Export Control & Disaster Simulator',
    shortTitle: 'Chokepoint & Shock Sim',
    category: 'Econometrics & Economics',
    summary:
      'Force-directed global trade network sizing nodes by Brandes Betweenness Centrality and simulating real-time Herfindahl-Hirschman Index (HHI) shifts and multi-hop supply deficits from export controls or natural disasters.',
    methodologyNote:
      'Models topological vulnerability across AI compute, battery-critical mineral refining, and disaster-exposed manufacturing corridors.',
    authors: ['Guilherme Viegas', 'Jinghan YANG', 'Yang SHI', 'Zihao XU'],
    stackTags: ['Supply Chains', 'NetworkX', 'D3 Force Physics', 'HHI & Centrality'],
    defaultSimulatedStatus: 'LIVE ENDPOINT',
    contract: ENDPOINT_CONTRACTS['network-shock'],
  },
  {
    id: 'app-hs-classifier',
    slug: 'hs-classifier',
    title: 'Neural HS-Code Classifier & Customs Valuation Auditor',
    shortTitle: 'Neural HS8 & Price Auditor',
    category: 'ML, Neural Nets & AI',
    summary:
      'Neural embedding + local LLM nomenclature classifier mapping free-text product descriptions to WCO HS8 codes, paired with a D3 Tukey box-and-jitter UN Comex unit-price distribution plot to flag valuation outliers.',
    methodologyNote:
      'Applies dense neural representations and temperature-calibrated softmax over customs schedules alongside empirical IQR outlier fences.',
    authors: ['Guilherme Viegas', 'BiUH Study Group'],
    stackTags: ['Neural Embeddings', 'Ollama LLM', 'D3 Box & Jitter', 'Anomaly Detection'],
    defaultSimulatedStatus: 'CACHED SNAPSHOT',
    contract: ENDPOINT_CONTRACTS['hs-classifier'],
  },
];
