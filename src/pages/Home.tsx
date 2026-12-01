import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Database,
  ExternalLink,
  FlaskConical,
  MapPin,
  Quote,
  Users,
} from 'lucide-react';
import { HeroNetworkGraph } from '../components/d3/HeroNetworkGraph';
import { BibtexModal } from '../components/ui/BibtexModal';
import { MarketTickerStrip } from '../components/ui/MarketTickerStrip';
import { TrackBadge } from '../components/ui/StatusBadge';
import { DATASETS } from '../data/datasets';
import { LAB_APPS } from '../data/labApps';
import { LAB_MEMBERS } from '../data/members';
import { METHODS } from '../data/methods';
import { STUDENT_WIP_STUDIES } from '../data/publications';
import type { Publication } from '../types';

const STUDY_THEMES = [
  'Econometrics',
  'Data Science',
  'Machine Learning',
  'Neural Networks',
  'Artificial Intelligence',
  'Economics',
  'Supply Chains',
  'UN Comtrade (Comex)',
];

export function Home() {
  const [bibtexTarget, setBibtexTarget] = useState<Publication | null>(null);
  const featuredMethods = METHODS.slice(0, 2);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-rule bg-scientific-grid">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-7">
              <a
                href="https://www.hainan-biuh.edu.cn/en/homepage/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex max-w-full items-center gap-2 rounded-2xl border border-rule bg-paper-elevated px-3 py-1.5 font-mono text-[11px] leading-snug text-ink-muted shadow-2xs transition hover:border-accent hover:text-ink sm:rounded-full sm:text-xs"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" />
                <span className="min-w-0">
                  Study Group at BiUH · Hainan Bielefeld University of Applied Sciences, China
                </span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
              </a>

              <h1 className="mt-5 font-serif text-3xl font-bold leading-[1.14] tracking-tight text-ink sm:text-5xl">
                Econometrics, Data Science &amp; Applied AI
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
                <strong>Nexus Data Lab</strong> is an research study group at{' '}
                <strong>BiUH (Hainan, China)</strong> led by <strong>Guilherme Viegas</strong>.
                Currently centered on the{' '}
                <span className="font-medium text-ink">
                  United Nations International Commerce (UN Comtrade / Comex)
                </span>{' '}
                dataset—and now expanding toward global tariff, critical-mineral, compute, and
                natural-disaster datasets—our bachelor researchers combine Econometrics, Data
                Science, Machine Learning, and Neural Networks with interactive workbenches.
              </p>

              {/* Core Study Group Themes */}
              <div className="mt-5 flex flex-wrap gap-1.5">
                {STUDY_THEMES.map((theme) => (
                  <span
                    key={theme}
                    className="rounded-md border border-rule bg-paper-elevated/90 px-2.5 py-0.5 font-mono text-[11px] font-medium text-ink-muted"
                  >
                    {theme}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/laboratory"
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <span>Explore the Laboratory</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/datasets"
                  className="inline-flex items-center gap-2 rounded-lg border border-rule-strong bg-paper-elevated px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-ink/40 hover:bg-paper-subtle"
                >
                  <Database className="h-4 w-4 text-accent" />
                  <span>UN Comex &amp; Datasets</span>
                </Link>
              </div>

              {/* Relocated Study Group Summary Strip */}
              <div className="mt-7 flex w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-rule bg-paper-elevated/90 px-4 py-2.5 font-mono text-xs text-ink-muted shadow-2xs backdrop-blur-xs sm:inline-flex sm:w-auto">
                <Link to="/members" className="inline-flex items-center gap-1.5 hover:text-ink">
                  <Users className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>
                    <strong className="text-ink">{LAB_MEMBERS.length}</strong> Members (1 Lead · 5 BiUH Students)
                  </span>
                </Link>
                <span className="hidden text-ink-faint sm:inline">·</span>
                <Link to="/datasets" className="inline-flex items-center gap-1.5 hover:text-ink">
                  <Database className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>
                    <strong className="text-ink">{DATASETS.length}</strong> Datasets
                  </span>
                </Link>
                <span className="hidden text-ink-faint sm:inline">·</span>
                <Link to="/publications" className="inline-flex items-center gap-1.5 hover:text-ink">
                  <BookOpen className="h-3.5 w-3.5 shrink-0 text-accent" />
                  <span>
                    <strong className="text-ink">{STUDENT_WIP_STUDIES.length}</strong> Ongoing WIP Studies
                  </span>
                </Link>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-5">
              <HeroNetworkGraph />
            </div>
          </div>
        </div>
      </section>

      {/* Rolling News-Channel Market, FX, Critical Commodities & Freight Ticker */}
      <MarketTickerStrip />

      {/* Ongoing Student Research Topics (Work in Progress) */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
              BiUH Bachelor Cohort · Work in Progress (Subject to Changes)
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-ink sm:text-3xl">
              Current Student Research Topics
            </h2>
          </div>
          <Link
            to="/publications"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
          >
            <span>Inspect Empirical Designs</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {STUDENT_WIP_STUDIES.map((pub) => (
            <article
              key={pub.id}
              className="flex flex-col justify-between rounded-xl border border-rule bg-paper-elevated p-5 shadow-editorial transition hover:border-rule-strong"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <TrackBadge track={pub.track} />
                  <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-amber-800 dark:text-amber-300">
                    Work in Progress
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-ink">
                  <Link to="/publications" className="hover:text-accent">
                    {pub.title}
                  </Link>
                </h3>

                <p className="mt-2 text-xs font-semibold text-accent">
                  {pub.authors.join(' & ')}{' '}
                  <span className="font-normal text-ink-faint">
                    · Bachelor Researcher{pub.authors.length > 1 ? 's (Joint Topic)' : ''}, BiUH
                  </span>
                </p>

                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                  {pub.abstract}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-rule pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {pub.tags.slice(0, 2).map((t) => (
                    <span
                      key={t}
                      className="rounded bg-paper-subtle px-2 py-0.5 font-mono text-[10.5px] text-ink-muted"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setBibtexTarget(pub)}
                  className="inline-flex items-center gap-1 rounded-md border border-rule bg-paper-subtle px-2.5 py-1 font-mono text-[11px] font-medium text-ink transition hover:border-rule-strong"
                >
                  <Quote className="h-3 w-3 text-accent" />
                  BibTeX
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Featured Section: 3 Highlighted Interactive Laboratory Apps */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
              Interactive D3.js Research Workbench
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-ink sm:text-3xl">
              Featured Laboratory Applications
            </h2>
          </div>
          <Link
            to="/laboratory"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
          >
            <span>Open Full Endpoint Registry</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {LAB_APPS.map((app) => (
            <div
              key={app.id}
              className="group flex flex-col justify-between rounded-xl border border-rule bg-paper-elevated p-5 shadow-editorial transition hover:border-rule-strong"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <TrackBadge track={app.category} />
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${app.defaultSimulatedStatus === 'LIVE ENDPOINT'
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/10 text-amber-800 dark:text-amber-300'
                      }`}
                  >
                    {app.defaultSimulatedStatus}
                  </span>
                </div>

                <h3 className="mt-3.5 font-serif text-xl font-semibold leading-snug text-ink group-hover:text-accent">
                  <Link to={`/laboratory/${app.slug}`}>{app.title}</Link>
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{app.summary}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {app.stackTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-rule bg-paper-subtle px-2 py-0.5 font-mono text-[10.5px] text-ink-muted"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-rule pt-3.5">
                <code className="font-mono text-[11px] text-ink-faint">
                  {app.contract.method} {app.contract.endpointPath}
                </code>
                <Link
                  to={`/laboratory/${app.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Launch App
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Latest 2 Methods Notes */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between border-b border-rule pb-3">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-accent">
              Reproducible Code &amp; Econometric Pipelines
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-ink">Latest Methods Notes</h2>
          </div>
          <Link
            to="/methods"
            className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
          >
            All Methods <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-2">
          {featuredMethods.map((method) => (
            <article
              key={method.id}
              className="rounded-xl border border-rule bg-paper-elevated p-5 shadow-editorial transition hover:border-rule-strong"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <TrackBadge track={method.track} />
                <span className="font-mono text-xs text-ink-faint">
                  {method.publishedAt} · {method.readingTimeMinutes} min read
                </span>
              </div>
              <h3 className="mt-3 font-serif text-lg font-semibold leading-snug text-ink hover:text-accent">
                <Link to={`/methods/${method.slug}`}>{method.title}</Link>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{method.summary}</p>
              <div className="mt-3.5 flex items-center justify-between border-t border-rule pt-3">
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-ink-muted">
                  <Code2 className="h-3.5 w-3.5 text-accent" />
                  {method.languages.join(' · ')}
                </div>
                <Link
                  to={`/methods/${method.slug}`}
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  Read Note →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <BibtexModal publication={bibtexTarget} onClose={() => setBibtexTarget(null)} />
    </div>
  );
}
