import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Compass,
  Database,
  FileText,
  FlaskConical,
  Search as SearchIcon,
  Users,
  X,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { BLOG_POSTS } from '../data/blog';
import { DATASETS } from '../data/datasets';
import { LAB_APPS } from '../data/labApps';
import { LAB_MEMBERS } from '../data/members';
import { METHODS } from '../data/methods';
import { PUBLICATIONS } from '../data/publications';

type SearchCategory =
  | 'All'
  | 'Laboratory'
  | 'Publications'
  | 'Methods'
  | 'Datasets'
  | 'Blog'
  | 'Members';

interface SearchIndexEntry {
  id: string;
  category: Exclude<SearchCategory, 'All'>;
  title: string;
  summary: string;
  bodyText: string;
  url: string;
  tags: string[];
  metaLabel?: string;
}

const CATEGORIES: readonly SearchCategory[] = [
  'All',
  'Laboratory',
  'Publications',
  'Methods',
  'Datasets',
  'Blog',
  'Members',
];

const QUICK_TAGS: readonly string[] = [
  'UN Comtrade (Comex)',
  'Econometrics',
  'DiD',
  'Critical Minerals',
  'AI Chips',
  'Supply Chains',
  'GWR',
  'Economic Complexity',
  'DuckDB',
  'Neural Networks',
  'Natural Disasters',
  'BiUH',
];

function buildSearchCorpus(): SearchIndexEntry[] {
  const entries: SearchIndexEntry[] = [];

  for (const app of LAB_APPS) {
    entries.push({
      id: `app-${app.id}`,
      category: 'Laboratory',
      title: app.title,
      summary: app.summary,
      bodyText: `${app.methodologyNote} ${app.authors.join(' ')} ${app.contract.endpointPath}`,
      url: `/laboratory/${app.slug}`,
      tags: [app.category, ...app.stackTags],
      metaLabel: `${app.contract.method} ${app.contract.endpointPath}`,
    });
  }

  for (const pub of PUBLICATIONS) {
    entries.push({
      id: `pub-${pub.id}`,
      category: 'Publications',
      title: pub.title,
      summary: pub.abstract,
      bodyText: `${pub.authors.join(' ')} ${pub.venue} ${pub.type} ${pub.statusLabel}`,
      url: '/publications',
      tags: [pub.type, ...pub.tags],
      metaLabel: `${pub.authors.join(', ')} · ${pub.year}`,
    });
  }

  for (const method of METHODS) {
    entries.push({
      id: `method-${method.id}`,
      category: 'Methods',
      title: method.title,
      summary: method.summary,
      bodyText: `${method.subtitle} ${method.bodyMarkdown} ${method.authors.map((a) => a.name).join(' ')}`,
      url: `/methods/${method.slug}`,
      tags: [method.track, ...method.languages],
      metaLabel: `${method.readingTimeMinutes} min read · ${method.difficulty}`,
    });
  }

  for (const ds of DATASETS) {
    entries.push({
      id: `ds-${ds.id}`,
      category: 'Datasets',
      title: ds.title,
      summary: ds.summary,
      bodyText: `${ds.shortCode} ${ds.sourceOrganization} ${ds.harmonizationNotes} ${ds.schema.map((c) => `${c.name} ${c.description}`).join(' ')}`,
      url: '/datasets',
      tags: [ds.format, ds.stageBadge, ds.track, 'UN Comtrade (Comex)'],
      metaLabel: `${ds.shortCode} · ${ds.format}`,
    });
  }

  for (const post of BLOG_POSTS) {
    entries.push({
      id: `blog-${post.id}`,
      category: 'Blog',
      title: post.title,
      summary: post.excerpt,
      bodyText: `${post.subtitle} ${post.bodyMarkdown} ${post.authorName}`,
      url: `/blog/${post.slug}`,
      tags: [post.category, ...post.tags],
      metaLabel: `${post.publishedAt} · ${post.authorName}`,
    });
  }

  for (const member of LAB_MEMBERS) {
    entries.push({
      id: `member-${member.id}`,
      category: 'Members',
      title: member.name,
      summary: member.bio,
      bodyText: `${member.roleTitle} ${member.academicBackground} ${member.activeProject?.title ?? ''}`,
      url: '/members',
      tags: [member.cohort, ...member.tracks, 'BiUH'],
      metaLabel: member.roleTitle,
    });
  }

  entries.push({
    id: 'page-about-biuh',
    category: 'Blog',
    title: 'About Nexus Data Lab & Hainan Bielefeld University of Applied Sciences (BiUH)',
    summary:
      'Institutional profile of BiUH in Yangpu Economic Development Zone, Danzhou, Hainan Free Trade Port, China, our Sino-German HSBI work-integrated model, and the 12-week study group workflow.',
    bodyText:
      'Econometrics Data Science Machine Learning Neural Networks Artificial Intelligence Economics Supply Chains UN Comtrade Comex Hainan Bielefeld University of Applied Sciences HSBI Germany',
    url: '/about',
    tags: ['BiUH', 'Econometrics', 'Supply Chains', 'UN Comtrade (Comex)'],
    metaLabel: 'Institutional Overview',
  });

  return entries;
}

const SEARCH_CORPUS = buildSearchCorpus();

function CategoryIcon({ category }: { category: SearchCategory }) {
  const cls = 'h-3.5 w-3.5 shrink-0';
  switch (category) {
    case 'Laboratory':
      return <FlaskConical className={cls} />;
    case 'Publications':
      return <BookOpen className={cls} />;
    case 'Methods':
      return <Code2 className={cls} />;
    case 'Datasets':
      return <Database className={cls} />;
    case 'Blog':
      return <FileText className={cls} />;
    case 'Members':
      return <Users className={cls} />;
    default:
      return <Compass className={cls} />;
  }
}

function categoryBadgeStyle(category: Exclude<SearchCategory, 'All'>): string {
  switch (category) {
    case 'Laboratory':
      return 'border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300';
    case 'Publications':
      return 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300';
    case 'Methods':
      return 'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300';
    case 'Datasets':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
    case 'Blog':
      return 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300';
    case 'Members':
      return 'border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300';
  }
}

function highlightMatches(text: string, rawQuery: string): ReactNode {
  const terms = rawQuery
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (terms.length === 0) return text;

  const regex = new RegExp(`(${terms.join('|')})`, 'gi');
  const parts = text.split(regex);

  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark
        key={i}
        className="rounded-xs bg-amber-400/30 px-0.5 text-ink dark:bg-amber-400/25 dark:text-amber-200"
      >
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState<SearchCategory>('All');
  const inputRef = useRef<HTMLInputElement | null>(null);

  const query = searchParams.get('q') ?? '';
  const activeTag = searchParams.get('tag') ?? '';

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const updateQuery = (nextQ: string) => {
    const next = new URLSearchParams(searchParams);
    if (nextQ.trim()) {
      next.set('q', nextQ);
    } else {
      next.delete('q');
    }
    setSearchParams(next, { replace: true });
  };

  const toggleTag = (tag: string) => {
    const next = new URLSearchParams(searchParams);
    if (activeTag.toLowerCase() === tag.toLowerCase()) {
      next.delete('tag');
    } else {
      next.set('tag', tag);
    }
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setSelectedCategory('All');
    setSearchParams({}, { replace: true });
    inputRef.current?.focus();
  };

  const results = useMemo(() => {
    const qLower = query.trim().toLowerCase();
    const tagLower = activeTag.trim().toLowerCase();
    const tokens = qLower ? qLower.split(/\s+/).filter(Boolean) : [];

    const scored: { entry: SearchIndexEntry; score: number }[] = [];

    for (const entry of SEARCH_CORPUS) {
      if (selectedCategory !== 'All' && entry.category !== selectedCategory) {
        continue;
      }

      const titleL = entry.title.toLowerCase();
      const summaryL = entry.summary.toLowerCase();
      const bodyL = entry.bodyText.toLowerCase();
      const tagsL = entry.tags.map((t) => t.toLowerCase());

      if (tagLower) {
        const matchesTag =
          tagsL.some((t) => t.includes(tagLower)) ||
          titleL.includes(tagLower) ||
          summaryL.includes(tagLower) ||
          bodyL.includes(tagLower);
        if (!matchesTag) continue;
      }

      let score = 1;
      if (tokens.length > 0) {
        let allTokensMatched = true;
        let tokenScore = 0;

        for (const tok of tokens) {
          let hit = false;
          if (titleL.includes(tok)) {
            tokenScore += titleL.startsWith(tok) ? 35 : 18;
            hit = true;
          }
          if (tagsL.some((t) => t.includes(tok))) {
            tokenScore += 14;
            hit = true;
          }
          if (summaryL.includes(tok)) {
            tokenScore += 9;
            hit = true;
          }
          if (bodyL.includes(tok)) {
            tokenScore += 4;
            hit = true;
          }
          if (!hit) {
            allTokensMatched = false;
            break;
          }
        }

        if (!allTokensMatched) continue;
        score = tokenScore;
      }

      scored.push({ entry, score });
    }

    if (tokens.length > 0) {
      scored.sort((a, b) => b.score - a.score);
    }

    return scored.map((s) => s.entry);
  }, [activeTag, query, selectedCategory]);

  const hasActiveFilters = Boolean(query || activeTag || selectedCategory !== 'All');

  return (
    <div>
      <PageHeader
        eyebrow="Global Knowledge & Empirical Index"
        title="Search Nexus Data Lab"
        description="Search across Nexus Data Lab’s publications, student research, quantitative methods, datasets, interactive apps, field notes, members, and more."
      />

      <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Search Input Box */}
        <div className="flex items-center rounded-xl border border-rule-strong bg-paper-elevated px-4 py-3 shadow-editorial focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20">
          <SearchIcon className="mr-3 h-5 w-5 shrink-0 text-accent" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder="Search publications, methods, UN Comex, datasets, concepts (e.g. DiD, Lithium, AI Chips, GWR, ECI)..."
            className="w-full bg-transparent text-base text-ink placeholder:text-ink-faint focus:outline-none"
            aria-label="Search across Nexus Data Lab"
          />
          {query && (
            <button
              type="button"
              onClick={() => updateQuery('')}
              className="ml-2 rounded-md p-1 text-ink-muted transition hover:bg-paper-subtle hover:text-ink"
              title="Clear search query"
              aria-label="Clear search query"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={clsx(
                  'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition',
                  active
                    ? 'border-blue-600 bg-blue-600 text-white shadow-2xs dark:border-blue-500 dark:bg-blue-500 dark:text-slate-950'
                    : 'border-rule bg-paper-elevated text-ink-muted hover:border-rule-strong hover:text-ink',
                )}
              >
                {cat !== 'All' && <CategoryIcon category={cat} />}
                <span>{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Quick #Tag Filter Pills + Reset */}
        <div className="mt-4 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="mr-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
            Filter by Tag:
          </span>
          {QUICK_TAGS.map((tag) => {
            const active = activeTag.toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={clsx(
                  'rounded-md border px-2.5 py-1 font-mono text-[11px] transition',
                  active
                    ? 'border-blue-500 bg-blue-500/15 font-semibold text-blue-700 dark:text-blue-300'
                    : 'border-rule bg-paper-subtle/80 text-ink-muted hover:border-rule-strong hover:text-ink',
                )}
              >
                #{tag}
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="ml-auto rounded-md border border-dashed border-red-500/40 px-2.5 py-1 font-mono text-[11px] font-medium text-red-600 transition hover:bg-red-500/10 dark:text-red-400"
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Results Status Bar */}
        <div className="mt-6 flex items-center justify-between border-b border-rule pb-3 text-xs text-ink-muted">
          <span>
            Showing <strong className="text-ink">{results.length}</strong> matching item
            {results.length === 1 ? '' : 's'}
            {activeTag && (
              <span>
                {' '}
                under tag <strong className="font-mono text-ink">#{activeTag}</strong>
              </span>
            )}
            {query.trim() && (
              <span>
                {' '}
                for “<strong className="text-ink">{query.trim()}</strong>”
              </span>
            )}
          </span>
          <span className="font-mono text-[11px] text-ink-faint">
            {SEARCH_CORPUS.length} indexed records
          </span>
        </div>

        {/* Results List */}
        <div className="mt-4 space-y-3.5">
          {results.length === 0 ? (
            <div className="rounded-xl border border-dashed border-rule-strong bg-paper-elevated px-6 py-14 text-center">
              <SearchIcon className="mx-auto h-9 w-9 text-ink-faint" />
              <h3 className="mt-3 font-serif text-lg font-bold text-ink">
                No matching content found
              </h3>
              <p className="mt-1 text-sm text-ink-muted">
                Try searching for broader keywords (e.g., <code>Comex</code>, <code>Tariff</code>,{' '}
                <code>Complexity</code>), or reset active filters.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-5 inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                Clear Search &amp; Show All
              </button>
            </div>
          ) : (
            results.map((item) => (
              <article
                key={item.id}
                className="group rounded-xl border border-rule bg-paper-elevated p-5 shadow-editorial transition hover:border-rule-strong"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={clsx(
                        'inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold',
                        categoryBadgeStyle(item.category),
                      )}
                    >
                      <CategoryIcon category={item.category} />
                      <span>{item.category}</span>
                    </span>
                    {item.metaLabel && (
                      <span className="font-mono text-[11px] text-ink-faint">
                        {item.metaLabel}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[11px] text-ink-faint">{item.url}</span>
                </div>

                <h2 className="mt-2.5 font-serif text-lg font-bold leading-snug text-ink group-hover:text-accent sm:text-xl">
                  <Link to={item.url}>{highlightMatches(item.title, query)}</Link>
                </h2>

                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                  {highlightMatches(item.summary, query)}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.slice(0, 4).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className="rounded border border-rule bg-paper-subtle px-2 py-0.5 font-mono text-[10.5px] text-ink-muted transition hover:border-accent hover:text-accent"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>

                  <Link
                    to={item.url}
                    className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-accent hover:underline"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

