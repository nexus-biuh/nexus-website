import {
  BookOpenCheck,
  BrainCircuit,
  Building2,
  Code2,
  Database,
  ExternalLink,
  GitPullRequest,
  Globe2,
  TrendingUp,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { CodeBlock } from '../components/ui/CodeBlock';

const RESEARCH_PILLARS = [
  {
    icon: Globe2,
    title: 'Global Supply Chains & UN Comex',
    description:
      'Mastering the United Nations International Commerce (UN Comtrade / Comex) database across battery-critical minerals, semiconductors, and multi-category disaster resilience.',
  },
  {
    icon: TrendingUp,
    title: 'Econometrics & Applied Economics',
    description:
      'Estimating causal effects of bilateral tariff shocks and supply disruptions via Difference-in-Differences (DiD), dynamic event studies, PPML gravity models, and HHI decompositions.',
  },
  {
    icon: BrainCircuit,
    title: 'Machine Learning, Neural Nets & AI',
    description:
      'Applying deep neural embeddings, representation learning, anomaly detection, and calibrated local LLMs to unstructured trade nomenclature and economic forecasting.',
  },
  {
    icon: Database,
    title: 'Data Science & Multi-Dataset Expansion',
    description:
      'Building fast, reproducible Python, R, and DuckDB pipelines that link UN Comex to global tariff schedules (WITS), disaster catalogs (EM-DAT), and mineral taxonomies.',
  },
];

const SPRINT_PHASES = [
  {
    weeks: 'Weeks 01 – 03',
    phase: 'Phase I · UN Comex Onboarding & Scoping',
    deliverable: 'Clean DuckDB/Python query pipeline + research question',
    details:
      'Bachelor students learn bilateral trade structures, HS6 concordances, and CIF/FOB mirror checks on UN Comtrade (Comex).',
  },
  {
    weeks: 'Weeks 04 – 06',
    phase: 'Phase II · Cross-Dataset Linking & Identification',
    deliverable: 'Harmonized panel + baseline econometric / ML design',
    details:
      'Merge UN Comex with tariff lists, EM-DAT disasters, or critical-mineral taxonomies and test pre-trends or validation splits.',
  },
  {
    weeks: 'Weeks 07 – 09',
    phase: 'Phase III · Modeling & Interactive Visualization',
    deliverable: 'DiD / Network / Neural estimates + D3 visual diagnostics',
    details:
      'Refine empirical specifications, run robustness checks, and expose interactive views in the Nexus Laboratory.',
  },
  {
    weeks: 'Weeks 10 – 12',
    phase: 'Phase IV · Peer Code Review & Working Paper',
    deliverable: 'Reproducible Git PR + BiUH seminar presentation',
    details:
      'Document methods, update working paper entries via GitHub Pull Request, and present findings to the BiUH community.',
  },
];

const SAMPLE_PR_SNIPPET = `# 1. Create a branch for your study-group update or method note
git checkout -b feat/comex-critical-minerals-update

# 2. Add or update Markdown / TypeScript registries:
#    -> src/content/methods/   (Technical tutorials with KaTeX & code)
#    -> src/content/blog/      (Study group & WIP showcase posts)
#    -> src/data/publications.ts | src/data/datasets.ts | src/data/members.ts

# 3. Verify strict TypeScript & production build before opening a PR
npm run typecheck && npm run build`;

export function About() {
  return (
    <div>
      <PageHeader
        eyebrow="Mission, Scope & Vision"
        title="About Nexus Data Lab"
        description="Nexus Data Lab is an undergraduate empirical study group at BiUH in Hainan, China, led by Guilherme Viegas. Grounded in the UN International Commerce (Comex) dataset and expanding toward broader global datasets, our bachelor students explore Econometrics, Data Science, Machine Learning, Neural Networks, AI, Economics, and Supply Chains."
      />

      <div className="mx-auto max-w-7xl space-y-14 px-4 pt-10 sm:px-6 lg:px-8">
        {/* Institutional Home: BiUH Hainan */}
        <section className="rounded-2xl border border-rule bg-paper-elevated p-6 shadow-editorial sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                <Building2 className="h-4 w-4" />
                <span>Our University Home · BiUH Hainan, China</span>
              </div>
              <h2 className="mt-2 font-serif text-2xl font-bold text-ink sm:text-3xl">
                Hainan Bielefeld University of Applied Sciences (BiUH)
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-[15.5px]">
                Located in the <strong>Yangpu Economic Development Zone of Danzhou City</strong> in
                the <strong>Hainan Free Trade Port</strong>,{' '}
                <a
                  href="https://www.hainan-biuh.edu.cn/en/homepage/"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
                >
                  Hainan Bielefeld University of Applied Sciences (BiUH / 海南比勒费尔德应用科学大学)
                </a>{' '}
                was established by Germany’s{' '}
                <em>Hochschule Bielefeld – University of Applied Sciences and Arts (HSBI)</em>. It
                is the first university in the Hainan Free Trade Port independently established by
                an overseas higher education institution and the first in China operated by a German
                public university.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-[15.5px]">
                Inspired by HSBI’s German <strong>“work-integrated”</strong> practice-oriented
                education philosophy—across undergraduate programs such as{' '}
                <em>Digital Technologies</em>, <em>Computer Science</em>,{' '}
                <em>Logistics Engineering</em>, <em>Industrial Engineering</em>,{' '}
                <em>Software Engineering</em>, and <em>Business Administration</em>—Nexus Data Lab
                gives BiUH bachelor students early, hands-on experience in empirical economics,
                modern data engineering, and applied AI research right at the crossroads of global
                maritime commerce in Hainan.
              </p>
            </div>

            <div className="space-y-3 rounded-xl border border-rule bg-paper-subtle/70 p-5 lg:col-span-4">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                BiUH Quick Profile
              </p>
              <ul className="space-y-2 text-xs text-ink-muted">
                <li>
                  <strong className="text-ink">Campus:</strong> Yangpu Economic Development Zone,
                  Danzhou, Hainan Province, China
                </li>
                <li>
                  <strong className="text-ink">Founding Partner:</strong> HSBI Germany (Hochschule
                  Bielefeld)
                </li>
                <li>
                  <strong className="text-ink">Study Group Composition:</strong> Lab Lead Guilherme
                  Viegas + BiUH Bachelor Student Researchers
                </li>
                <li>
                  <strong className="text-ink">Current Data Trajectory:</strong> UN Comtrade
                  (Comex) → Tariffs, Critical Minerals, AI Compute &amp; Disasters
                </li>
              </ul>
              <div className="pt-2">
                <a
                  href="https://www.hainan-biuh.edu.cn/en/homepage/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                >
                  <span>Visit Official BiUH Website</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Core Study Pillars */}
        <section>
          <div className="max-w-3xl">
            <h2 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
              Core Themes &amp; Disciplinary Scope
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
              Our study group bridges quantitative economic reasoning with computational methods—connecting{' '}
              <strong>
                Econometrics, Data Science, Machine Learning, Neural Networks, Artificial
                Intelligence, Economics, and Supply Chains
              </strong>
              .
            </p>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {RESEARCH_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-rule bg-paper-elevated p-5 shadow-editorial"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-3.5 font-serif text-lg font-bold leading-snug text-ink">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 12-Week Study Group Research Workflow */}
        <section className="rounded-2xl border border-rule bg-paper-elevated p-6 shadow-editorial sm:p-8">
          <div className="flex flex-col justify-between gap-2 border-b border-rule pb-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
                Undergraduate Mentorship Workflow
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-ink">
                12-Week Study Group Sprint Cycle
              </h2>
            </div>
            <span className="font-mono text-xs text-ink-faint">
              From Raw UN Comex Tables to Working Papers
            </span>
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-4">
            {SPRINT_PHASES.map((step, index) => (
              <div
                key={step.weeks}
                className="relative flex flex-col justify-between rounded-xl border border-rule bg-paper-subtle/60 p-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded bg-blue-600 px-2 py-0.5 font-mono text-[10.5px] font-semibold text-white">
                      {step.weeks}
                    </span>
                    <span className="font-mono text-xs font-bold text-ink-faint">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-base font-bold text-ink">{step.phase}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-ink-muted">{step.details}</p>
                </div>

                <div className="mt-4 border-t border-rule pt-2.5 font-mono text-[11px] text-ink">
                  <span className="block text-[10px] uppercase text-ink-faint">Milestone:</span>
                  {step.deliverable}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Study Group Cadence */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-rule bg-paper-elevated p-6 shadow-editorial">
            <div className="flex items-center gap-2.5">
              <BookOpenCheck className="h-5 w-5 text-accent" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                Reading &amp; Research Design Clinic
              </span>
            </div>
            <h3 className="mt-2 font-serif text-xl font-bold text-ink">
              Econometrics, Supply Chains &amp; Theory Sessions
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
              Collaborative discussions unpacking trade policy identification (DiD and gravity
              models), supply-chain network metrics (HHI and centrality), and machine learning /
              neural network architectures—helping bachelor students refine evolving research
              questions.
            </p>
          </div>

          <div className="rounded-xl border border-rule bg-paper-elevated p-6 shadow-editorial">
            <div className="flex items-center gap-2.5">
              <Code2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                Hands-On Data &amp; Code Lab
              </span>
            </div>
            <h3 className="mt-2 font-serif text-xl font-bold text-ink">
              DuckDB, Python/R &amp; Neural Pipeline Reviews
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
              Practical code clinics reviewing UN Comtrade (Comex) harmonization scripts, cross-dataset
              joins with EM-DAT and tariff schedules, PyTorch/LLM experiments, and interactive D3.js
              visualizations.
            </p>
          </div>
        </section>

        {/* How to Contribute via Git PR */}
        <section
          id="contribute-pr"
          className="scroll-mt-24 rounded-2xl border border-rule bg-paper-elevated p-6 shadow-editorial sm:p-8"
        >
          <div className="flex items-center gap-2.5">
            <GitPullRequest className="h-5 w-5 text-accent" />
            <h2 className="font-serif text-2xl font-bold text-ink">
              Publishing Research Updates via GitHub Pull Request
            </h2>
          </div>

          <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-ink-muted">
            BiUH student members can update their work-in-progress abstracts, publish new Methods
            notes, or document additional datasets directly through Git Pull Requests:
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-rule bg-paper-subtle/60 p-4">
              <span className="font-mono text-xs font-bold text-accent">Step 01 · Edit Content</span>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                Add a Markdown tutorial in <code>src/content/methods/</code> or update your ongoing
                project entry in <code>src/data/publications.ts</code>.
              </p>
            </div>
            <div className="rounded-xl border border-rule bg-paper-subtle/60 p-4">
              <span className="font-mono text-xs font-bold text-accent">Step 02 · Typecheck</span>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                Run <code>npm run typecheck</code> and <code>npm run build</code> locally to verify
                TypeScript and Zod contracts.
              </p>
            </div>
            <div className="rounded-xl border border-rule bg-paper-subtle/60 p-4">
              <span className="font-mono text-xs font-bold text-accent">Step 03 · Open PR</span>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                Submit a Pull Request for review with Guilherme Viegas; Cloudflare Pages automatically
                builds a live preview.
              </p>
            </div>
          </div>

          <div className="mt-5">
            <CodeBlock
              compact
              language="bash"
              title="BiUH Student Git PR Workflow"
              code={SAMPLE_PR_SNIPPET}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
