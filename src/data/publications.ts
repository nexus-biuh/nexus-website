import type { Publication } from '../types';

export const PUBLICATIONS: Publication[] = [
  /* ==========================================================================
   * Lab Lead Publications — Guilherme Viegas (https://www.guilhermeviegas.dev/publications/)
   * ========================================================================== */
  {
    id: 'pub-viegas-plosone-2024',
    slug: 'export-industrial-complexity-regional-growth-brazil',
    collection: 'lead-publication',
    title: 'Did Industrial and Export Complexity Drive Regional Economic Growth in Brazil?',
    authors: [
      'Ben-Hur Francisco Cardoso',
      'Eva Yamila da Silva Catela',
      'Guilherme Viegas',
      'Flávio L. Pinheiro',
      'Dominik Hartmann',
    ],
    year: 2024,
    statusLabel: 'Peer-Reviewed · Available',
    venue: 'PLOS ONE, 19(12), e0313945',
    track: 'Econometrics & Economics',
    type: 'Journal Article',
    abstract:
      'Drivers of regional growth: a comparative econometric analysis of Economic Complexity Indices (ECI) derived from international export (Comex) and formal employment microdata to uncover structural transformation patterns across the Brazilian industrial landscape.',
    keyEquationLatex:
      'g_{r, t \\to t+\\Delta} = \\alpha + \\beta_1 \\text{ECI}_{r,t}^{\\text{export}} + \\beta_2 \\text{ECI}_{r,t}^{\\text{industry}} + \\boldsymbol{\\gamma}^\\top \\mathbf{X}_{r,t} + \\varepsilon_{r,t}',
    tags: ['Economic Complexity (ECI)', 'Trade', 'Regional Growth', 'PLOS ONE', 'Brazil'],
    bibtex: `@article{cardoso2024industrial,
  title   = {Did industrial and export complexity drive regional economic growth in Brazil?},
  author  = {Cardoso, Ben-Hur Francisco and Catela, Eva Yamila da Silva and Viegas, Guilherme and Pinheiro, Fl{\\'a}vio L. and Hartmann, Dominik},
  journal = {PLOS ONE},
  volume  = {19},
  number  = {12},
  pages   = {e0313945},
  year    = {2024},
  doi     = {10.1371/journal.pone.0313945}
}`,
    links: {
      doi: 'https://doi.org/10.1371/journal.pone.0313945',
      external: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0313945',
    },
    featured: true,
  },
  {
    id: 'pub-viegas-masters-thesis-2024',
    slug: 'masters-thesis-migration-dynamics-in-brazil',
    collection: 'lead-publication',
    title: 'Master’s Thesis: Migration Dynamics in Brazil',
    authors: ['Guilherme Viegas'],
    year: 2024,
    statusLabel: 'Thesis · Available',
    venue: 'NOVA Information Management School (NOVA IMS), Universidade NOVA de Lisboa',
    track: 'Data Science & Engineering',
    type: 'Academic Thesis',
    abstract:
      'A comprehensive decoding of human movement. Investigates the complex socioeconomic and spatial drivers of internal migration dynamics in Brazil, utilizing high-resolution spatial datasets, demographic panels, and regional economic indicators.',
    tags: ['Master’s Thesis', 'Migration', 'Data Science', 'Socioeconomics', 'Demographics'],
    bibtex: `@mastersthesis{viegas2024migration,
  title  = {Migration Dynamics in Brazil},
  author = {Viegas, Guilherme},
  school = {NOVA Information Management School (NOVA IMS), Universidade NOVA de Lisboa},
  year   = {2024},
  url    = {https://run.unl.pt/handle/10362/180815}
}`,
    links: {
      external: 'https://run.unl.pt/handle/10362/180815',
    },
    featured: true,
  },
  {
    id: 'pub-viegas-ssrn-gwr-2023',
    slug: 'knowledge-spillovers-across-micro-regions-of-brazil',
    collection: 'lead-publication',
    title:
      'Higher Education, Economic Complexity, and Knowledge Spillovers Across Micro-Regions of Brazil: A Geographically Weighted Regression Approach',
    authors: ['Guilherme Viegas', 'Dominik Hartmann'],
    year: 2023,
    statusLabel: 'White Paper · Available',
    venue: 'SSRN Electronic Journal (Abstract #4549754)',
    track: 'Econometrics & Economics',
    type: 'SSRN',
    abstract:
      'Probing the spatiality of innovation. Utilizes Geographically Weighted Regression (GWR) across Brazilian micro-regions to map how field-specific higher education human capital and export complexity (Comex Stat) interact to shape regional knowledge spillovers and spatial inequality.',
    keyEquationLatex:
      '\\hat{\\boldsymbol{\\beta}}(u_i, v_i) = \\left( \\mathbf{X}^\\top \\mathbf{W}(u_i, v_i) \\mathbf{X} \\right)^{-1} \\mathbf{X}^\\top \\mathbf{W}(u_i, v_i) \\mathbf{y}',
    tags: ['GWR', 'Knowledge Spillovers', 'Economic Complexity', 'Spatial Econometrics', 'SSRN'],
    bibtex: `@article{viegas2023higher,
  title   = {Higher Education, Economic Complexity, and Knowledge Spillovers Across Micro-Regions of Brazil: A Geographically Weighted Regression Approach},
  author  = {Viegas, Guilherme and Hartmann, Dominik},
  journal = {SSRN Electronic Journal},
  year    = {2023},
  doi     = {10.2139/ssrn.4549754},
  url     = {https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4549754}
}`,
    links: {
      doi: 'https://doi.org/10.2139/ssrn.4549754',
      external: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4549754',
    },
    featured: true,
  },
  {
    id: 'pub-viegas-bachelor-thesis-2022',
    slug: 'bachelor-thesis-human-capital-knowledge-spillovers-complexity',
    collection: 'lead-publication',
    title: 'Bachelor’s Thesis: Human Capital, Knowledge Spillovers, and Economic Complexity',
    authors: ['Guilherme Viegas'],
    year: 2022,
    statusLabel: 'Thesis · Available',
    venue: 'Universidade Federal de Santa Catarina (UFSC)',
    track: 'Econometrics & Economics',
    type: 'Academic Thesis',
    abstract:
      'Foundations of regional complexity. Explores the interplay between human capital accumulation and spatial knowledge diffusion as primary catalysts for productive diversification and regional economic transformation.',
    tags: ['Bachelor’s Thesis', 'Human Capital', 'Knowledge Spillovers', 'Complexity', 'UFSC'],
    bibtex: `@thesis{viegas2022humancapital,
  title  = {Human Capital, Knowledge Spillovers, and Economic Complexity},
  author = {Viegas, Guilherme},
  school = {Universidade Federal de Santa Catarina (UFSC)},
  type   = {Bachelor's Thesis},
  year   = {2022},
  url    = {https://repositorio.ufsc.br/handle/123456789/241843}
}`,
    links: {
      external: 'https://repositorio.ufsc.br/handle/123456789/241843',
    },
  },
  {
    id: 'pub-viegas-osesc-poster',
    slug: 'socioeconomic-observatory-of-santa-catarina',
    collection: 'lead-publication',
    title: 'Socioeconomic Observatory of Santa Catarina (OSESC)',
    authors: ['Guilherme Viegas'],
    year: 2022,
    statusLabel: 'Poster PDF · Available',
    venue: 'Regional Socioeconomic Analytics & Time-Series Forecasting Observatory',
    track: 'Data Science & Engineering',
    type: 'Poster & Technical Report',
    abstract:
      'Monitoring regional development: a specialized analytical dashboard and research poster designed to track, analyze, and forecast municipal and regional socioeconomic time series in Santa Catarina, providing actionable indicators for public development planning.',
    tags: ['Time Series', 'Forecasting', 'Dashboard', 'Socioeconomics', 'Santa Catarina'],
    bibtex: `@misc{viegas2022osesc,
  title  = {Socioeconomic Observatory of Santa Catarina},
  author = {Viegas, Guilherme},
  note   = {Research Poster and Regional Forecasting Dashboard},
  year   = {2022},
  url    = {https://www.guilhermeviegas.dev/publications/poster_osesc.pdf}
}`,
    links: {
      pdf: 'https://www.guilhermeviegas.dev/publications/poster_osesc.pdf',
    },
  },
  {
    id: 'pub-viegas-benchmarking-spatial-stats',
    slug: 'benchmarking-spatial-statistics',
    collection: 'lead-publication',
    title: 'Benchmarking Spatial Statistics',
    authors: ['Guilherme Viegas'],
    year: 2026,
    statusLabel: 'Coming Soon · Hardware Verification',
    venue: 'Computational Spatial Statistics & Hardware Optimization Benchmark',
    track: 'Data Science & Engineering',
    type: 'Poster & Technical Report',
    abstract:
      'Pushing the limits of spatial computation: a rigorous technical benchmark of spatial autocorrelation (Moran’s I) and spatial econometrics algorithms across diverse CPU/GPU hardware architectures, focusing on memory layout, parallelization, and code optimization.',
    tags: ['Spatial Statistics', 'Moran’s I', 'Benchmarking', 'Hardware Optimization', 'Performance'],
    bibtex: `@unpublished{viegas2026benchmarking,
  title  = {Benchmarking Spatial Statistics},
  author = {Viegas, Guilherme},
  note   = {Technical benchmark undergoing final hardware verification},
  year   = {2026}
}`,
    links: {},
  },

  /* ==========================================================================
   * BiUH Bachelor Cohort — Ongoing Student Research Topics (Work in Progress)
   * ========================================================================== */
  {
    id: 'wip-huo-critical-minerals',
    slug: 'dynamic-import-sourcing-processed-battery-critical-minerals',
    collection: 'student-wip',
    title:
      'Persistent Diversification or Supplier Replacement? Dynamic Import-Sourcing Regimes in Processed Battery-Critical Mineral Products, 2012–2024',
    authors: ['Xuzhou HUO'],
    advisor: 'Guilherme Viegas (Lab Lead)',
    year: 2026,
    statusLabel: 'Work in Progress · Subject to Revision',
    venue: 'Nexus Data Lab Undergraduate Research Series · BiUH Hainan (UN Comex Track)',
    track: 'Supply Chains & Comex',
    type: 'Work in Progress (WIP)',
    abstract:
      'Ongoing bachelor research investigating whether major battery-manufacturing and importing economies achieve genuine, persistent multi-supplier diversification or merely substitute one dominant foreign supplier for another over time. Using harmonized UN Comtrade (Comex) bilateral trade flows (2012–2024) across processed lithium, cobalt, nickel, manganese, and graphite subheadings, this study decomposes dynamic Herfindahl-Hirschman concentration shifts into incumbent share adjustments, new supplier entry, and partner exit.',
    keyEquationLatex:
      '\\Delta \\text{HHI}_{ipt} = \\sum_{j \\in \\mathcal{C}_t} \\left(s_{ijpt}^2 - s_{ijp,t-1}^2\\right) + \\sum_{j \\in \\mathcal{E}_t} s_{ijpt}^2 - \\sum_{j \\in \\mathcal{X}_t} s_{ijp,t-1}^2',
    tags: ['UN Comtrade (Comex)', 'Battery-Critical Minerals', 'Import Diversification', 'HHI Dynamics'],
    bibtex: `@unpublished{huo2026battery,
  title  = {Persistent Diversification or Supplier Replacement? Dynamic Import-Sourcing Regimes in Processed Battery-Critical Mineral Products, 2012--2024},
  author = {Huo, Xuzhou},
  note   = {Work in progress, Nexus Data Lab Study Group (Supervised by Guilherme Viegas), Hainan Bielefeld University of Applied Sciences (BiUH)},
  year   = {2026}
}`,
    links: {
      workbench: '/laboratory/trade-explorer',
      github: 'https://github.com/nexus-biuh',
    },
    featured: true,
  },
  {
    id: 'wip-cai-tariff-did',
    slug: 'us-tariff-shocks-chinese-export-performance-did',
    collection: 'student-wip',
    title:
      'Did US Tariff Shocks Reshape Chinese Export Performance? A DiD Analysis with Cross-Country Control Groups',
    authors: ['Ruilang CAI'],
    advisor: 'Guilherme Viegas (Lab Lead)',
    year: 2026,
    statusLabel: 'Work in Progress · Subject to Revision',
    venue: 'Nexus Data Lab Undergraduate Research Series · BiUH Hainan (Econometrics Track)',
    track: 'Econometrics & Economics',
    type: 'Work in Progress (WIP)',
    abstract:
      'Ongoing bachelor study evaluating the causal impact of US bilateral tariff shocks on Chinese export values, unit prices, and third-market reallocation. Pairing UN Comtrade (Comex) HS6 product-partner panels with statutory and effective tariff schedules, the empirical design employs Difference-in-Differences (DiD) and dynamic event-study specifications benchmarked against non-targeted destination control groups to test parallel pre-trends, export deflection, and margin adjustments.',
    keyEquationLatex:
      '\\ln Y_{pct} = \\alpha_{pc} + \\gamma_{ct} + \\sum_{\\tau \\neq -1} \\beta_{\\tau} \\left(\\text{Treated}_{pc} \\times \\mathbf{1}\\{t = \\tau\\}\\right) + \\boldsymbol{\\theta}^\\top \\mathbf{X}_{pct} + \\varepsilon_{pct}',
    tags: ['Difference-in-Differences (DiD)', 'US Tariff Shocks', 'Chinese Exports', 'UN Comtrade (Comex)'],
    bibtex: `@unpublished{cai2026tariffs,
  title  = {Did US Tariff Shocks Reshape Chinese Export Performance? A DiD Analysis with Cross-Country Control Groups},
  author = {Cai, Ruilang},
  note   = {Work in progress, Nexus Data Lab Study Group (Supervised by Guilherme Viegas), Hainan Bielefeld University of Applied Sciences (BiUH)},
  year   = {2026}
}`,
    links: {
      workbench: '/laboratory/trade-explorer',
      github: 'https://github.com/nexus-biuh',
    },
    featured: true,
  },
  {
    id: 'wip-yang-ai-chips-chokepoints',
    slug: 'choke-points-and-compute-ai-chips-export-controls',
    collection: 'student-wip',
    title:
      'Choke Points and Compute: China’s Access to AI Chips Following Advanced Computing Export Controls',
    authors: ['Jinghan YANG'],
    advisor: 'Guilherme Viegas (Lab Lead)',
    year: 2026,
    statusLabel: 'Work in Progress · Subject to Revision',
    venue: 'Nexus Data Lab Undergraduate Research Series · BiUH Hainan (AI & Supply Chains Track)',
    track: 'ML, Neural Nets & AI',
    type: 'Work in Progress (WIP)',
    abstract:
      'Ongoing bachelor study examining topological choke points across global semiconductor, GPU/accelerator, and semiconductor manufacturing equipment trade networks following advanced computing export controls. Drawing on UN Comtrade (Comex) bilateral and mirror-trade declarations (HS 854231, 847150, 848620), the research tracks shifts in intermediary routing hubs, unit-value composition, and network centrality.',
    keyEquationLatex:
      'C_B(v) = \\sum_{s \\neq v \\neq t} \\frac{\\sigma_{st}(v)}{\\sigma_{st}}, \\qquad \\Delta_{ijpt}^{\\text{mirror}} = \\ln M_{ijpt}^{\\text{CIF}} - \\ln X_{jipt}^{\\text{FOB}}',
    tags: ['AI Chips & Compute', 'Export Controls', 'Network Chokepoints', 'UN Comtrade (Comex)'],
    bibtex: `@unpublished{yang2026compute,
  title  = {Choke Points and Compute: China's Access to AI Chips Following Advanced Computing Export Controls},
  author = {Yang, Jinghan},
  note   = {Work in progress, Nexus Data Lab Study Group (Supervised by Guilherme Viegas), Hainan Bielefeld University of Applied Sciences (BiUH)},
  year   = {2026}
}`,
    links: {
      workbench: '/laboratory/network-shock',
      github: 'https://github.com/nexus-biuh',
    },
    featured: true,
  },
  {
    id: 'wip-shi-xu-natural-disasters-supply-chains',
    slug: 'natural-disasters-impact-global-supply-chains-product-categories',
    collection: 'student-wip',
    title:
      'Analyzing How Natural Disasters Impact Global Supply Chains Across Different Product Categories',
    authors: ['Yang SHI', 'Zihao XU'],
    advisor: 'Guilherme Viegas (Lab Lead)',
    year: 2026,
    statusLabel: 'Work in Progress · Joint Study · Subject to Revision',
    venue: 'Nexus Data Lab Undergraduate Research Series · BiUH Hainan (Multi-Dataset Track)',
    track: 'Data Science & Engineering',
    type: 'Work in Progress (WIP)',
    abstract:
      'Collaborative ongoing bachelor research by Yang SHI and Zihao XU connecting our core UN Comtrade (Comex) international commerce dataset with global natural disaster event catalogs (EM-DAT). By stratifying bilateral trade flows across primary commodities, processed intermediates, and complex capital/electronic goods, the team estimates how flood, typhoon, and seismic shocks propagate differently across product categories and supplier networks.',
    keyEquationLatex:
      '\\Delta \\ln X_{ijgt} = \\sum_{k=0}^{K} \\delta_{g,k} \\, \\text{DisasterShock}_{i, t-k} + \\mu_{ijg} + \\lambda_{jgt} + u_{ijgt}',
    tags: ['Natural Disasters', 'Global Supply Chains', 'Product Categories', 'UN Comex + EM-DAT'],
    bibtex: `@unpublished{shixu2026disasters,
  title  = {Analyzing How Natural Disasters Impact Global Supply Chains Across Different Product Categories},
  author = {Shi, Yang and Xu, Zihao},
  note   = {Joint work in progress, Nexus Data Lab Study Group (Supervised by Guilherme Viegas), Hainan Bielefeld University of Applied Sciences (BiUH)},
  year   = {2026}
}`,
    links: {
      workbench: '/laboratory/network-shock',
      github: 'https://github.com/nexus-biuh',
    },
    featured: true,
  },
];

export const LEAD_PUBLICATIONS = PUBLICATIONS.filter((p) => p.collection === 'lead-publication');
export const STUDENT_WIP_STUDIES = PUBLICATIONS.filter((p) => p.collection === 'student-wip');
