export type ResearchTrack =
  | 'Econometrics & Economics'
  | 'Supply Chains & Comex'
  | 'ML, Neural Nets & AI'
  | 'Data Science & Engineering';

export type PublicationType =
  | 'Journal Article'
  | 'SSRN'
  | 'White Paper'
  | 'Working Paper / SSRN'
  | 'Academic Thesis'
  | 'Poster & Technical Report'
  | 'Work in Progress (WIP)'
  | (string & {});

export type EndpointMode = 'live' | 'cached';

export type ConnectionState =
  | 'checking'
  | 'live'
  | 'cached-fallback'
  | 'cached-manual'
  | 'error';

export type DatasetFormat = 'Parquet' | 'PostGIS' | 'CSV';

export type MemberGroup =
  | 'Lab Lead & Faculty Advisor'
  | 'Bachelor Student Researchers (BiUH)';

export interface EndpointContractSchema {
  method: 'GET' | 'POST';
  endpointPath: string;
  upstreamService: string;
  tunnelUrl: string;
  healthPath: string;
  fallbackJsonPath: string;
  timeoutMs: number;
  requestExample: Record<string, unknown>;
  responseSchemaSummary: Record<string, string>;
  curlSnippet: string;
}

export interface LabAppRegistryItem {
  id: string;
  slug: 'trade-explorer' | 'network-shock' | 'hs-classifier';
  title: string;
  shortTitle: string;
  category: ResearchTrack;
  summary: string;
  methodologyNote: string;
  authors: string[];
  stackTags: string[];
  defaultSimulatedStatus: 'LIVE ENDPOINT' | 'CACHED SNAPSHOT';
  contract: EndpointContractSchema;
}

/* ---------- App 1: UN Comex Bilateral Trade & Strategic Goods Explorer ---------- */

export interface TradeQuarterlyPoint {
  period: string; // e.g. "2021-Q3"
  reporterValueMusd: number;
  mirrorValueMusd: number;
  ciLowerMusd: number;
  ciUpperMusd: number;
}

export interface PartnerQuarterlySeries {
  partnerIso: string;
  partnerName: string;
  region: string;
  points: TradeQuarterlyPoint[];
}

export interface TradeCommodityDataset {
  hsCode: '854231' | '283691' | '850760';
  hsLabel: string;
  unitNote: string;
  reporters: {
    reporterIso: string;
    reporterName: string;
    partners: PartnerQuarterlySeries[];
  }[];
}

export interface TradeExplorerPayload {
  generatedAt: string;
  source: string;
  commodities: TradeCommodityDataset[];
}

/* ---------- App 2: Supply Chain Chokepoint & Disaster/Control Shock Simulator ---------- */

export interface SupplyNode {
  id: string;
  iso3: string;
  label: string;
  clusterRole: string;
  region: 'East Asia' | 'Europe' | 'North America' | 'Southeast Asia' | 'South America & Oceania';
  baselineExportMusd: number;
  domesticBufferShare: number;
}

export interface SupplyEdge {
  source: string;
  target: string;
  volumeMusd: number;
  commodityGroup: 'AI Chips & Compute' | 'Battery-Critical Minerals' | 'Industrial Intermediates';
  substitutability: number; // 0 (rigid chokepoint) to 1 (easily substituted)
}

export interface NetworkShockPayload {
  generatedAt: string;
  networkName: string;
  nodes: SupplyNode[];
  edges: SupplyEdge[];
}

export interface ComputedNodeMetrics extends SupplyNode {
  betweennessCentrality: number;
  inDegreeVolumeMusd: number;
  outDegreeVolumeMusd: number;
  postShockExportMusd: number;
  supplyDeficitPct: number;
  vulnerabilityScore: number; // 0 - 100 composite index
  isShockOrigin: boolean;
}

/* ---------- App 3: Neural HS-Code Semantic Classifier & Valuation Auditor ---------- */

export interface HistoricalPriceObservation {
  id: string;
  partnerIso: string;
  partnerName: string;
  incoterm: 'FOB' | 'CIF';
  period: string;
  unitPriceUsd: number;
  quantityUnits: number;
}

export interface HsCandidateRecord {
  hsCode: string;
  hs6: string;
  title: string;
  chapterNote: string;
  mfnTariffPct: number;
  keywords: string[];
  baseLogit: number;
  referenceUnit: string;
  historicalPrices: HistoricalPriceObservation[];
}

export interface HsPresetSample {
  id: string;
  label: string;
  description: string;
  suggestedUnitPriceUsd: number;
  defaultIncoterm: 'FOB' | 'CIF';
  expectedTopHs: string;
}

export interface HsClassifierPayload {
  generatedAt: string;
  modelVersion: string;
  presets: HsPresetSample[];
  catalog: HsCandidateRecord[];
}

export interface RankedHsPrediction {
  hsCode: string;
  hs6: string;
  title: string;
  chapterNote: string;
  mfnTariffPct: number;
  probability: number;
  matchedTerms: string[];
  referenceUnit: string;
  historicalPrices: HistoricalPriceObservation[];
}

/* ---------- Telemetry Health ---------- */

export interface TelemetryServiceItem {
  id: string;
  name: string;
  engine: string;
  endpointPath: string;
  status: 'online' | 'cached' | 'degraded';
  latencyMs: number | null;
  uptimePct: number;
}

export interface TelemetryHealthPayload {
  checkedAt: string;
  tunnelGateway: string;
  services: TelemetryServiceItem[];
}

/* ---------- Academic Portal Content Entities ---------- */

export interface Publication {
  id: string;
  slug: string;
  collection: 'lead-publication' | 'student-wip';
  title: string;
  authors: string[];
  advisor?: string;
  year: number;
  statusLabel: string;
  venue: string;
  track: ResearchTrack;
  type: PublicationType;
  abstract: string;
  keyEquationLatex?: string;
  tags: string[];
  bibtex: string;
  links: {
    pdf?: string;
    arxiv?: string;
    doi?: string;
    external?: string;
    github?: string;
    workbench?: string;
  };
  featured?: boolean;
}

export interface MethodTocItem {
  id: string;
  title: string;
  level: 2 | 3;
}

export interface MethodArticle {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  publishedAt: string;
  readingTimeMinutes: number;
  difficulty: 'Foundational' | 'Intermediate' | 'Advanced';
  track: ResearchTrack;
  languages: ('Python' | 'DuckDB' | 'SQL' | 'R' | 'PyTorch')[];
  authors: {
    name: string;
    memberId: string;
    role: string;
  }[];
  summary: string;
  reproducibilityRepo: string;
  toc: MethodTocItem[];
  bodyMarkdown: string;
  featured?: boolean;
}

export interface DatasetColumnSchema {
  name: string;
  type: string;
  nullable: boolean;
  description: string;
  example: string;
}

export interface DatasetEntry {
  id: string;
  slug: string;
  title: string;
  shortCode: string;
  stageBadge: 'Core Study Group Dataset' | 'Expansion Dataset';
  track: ResearchTrack;
  sourceOrganization: string;
  temporalCoverage: string;
  granularity: string;
  updateFrequency: string;
  format: DatasetFormat;
  rowCount: string;
  compressedSize: string;
  license: string;
  summary: string;
  harmonizationNotes: string;
  maintainers: string[];
  schema: DatasetColumnSchema[];
  duckdbSnippet: string;
  apiCurlSnippet: string;
}

export interface BlogPostEntry {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  publishedAt: string;
  category: 'Study Group Overview' | 'Research Showcase (WIP)' | 'Infrastructure & ML Tooling';
  readingTimeMinutes: number;
  authorName: string;
  authorMemberId: string;
  authorRole: string;
  excerpt: string;
  tags: string[];
  bodyMarkdown: string;
  featured?: boolean;
}

export interface LabMember {
  id: string;
  name: string;
  initials: string;
  group: MemberGroup;
  roleTitle: string;
  academicBackground: string;
  cohort: string;
  tracks: ResearchTrack[];
  bio: string;
  researchStatus?: string;
  activeProject?: {
    title: string;
    href: string;
  };
  links: {
    github?: string;
    linkedin?: string;
    substack?: string;
    email?: string;
    scholar?: string;
    orcid?: string;
    website?: string;
  };
}
