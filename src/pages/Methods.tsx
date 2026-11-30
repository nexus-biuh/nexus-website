import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Code2 } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { TrackBadge } from '../components/ui/StatusBadge';
import { TagFilter } from '../components/ui/TagFilter';
import { METHODS } from '../data/methods';
import type { ResearchTrack } from '../types';

const TRACK_FILTERS: readonly ('All Themes' | ResearchTrack)[] = [
  'All Themes',
  'Supply Chains & Comex',
  'Econometrics & Economics',
  'ML, Neural Nets & AI',
  'Data Science & Engineering',
];

const LANG_FILTERS = ['All Tools', 'Python', 'DuckDB', 'SQL', 'R', 'PyTorch'] as const;

export function Methods() {
  const [trackFilter, setTrackFilter] = useState<'All Themes' | ResearchTrack>('All Themes');
  const [langFilter, setLangFilter] = useState<(typeof LANG_FILTERS)[number]>('All Tools');

  const filteredMethods = useMemo(() => {
    return METHODS.filter((m) => {
      if (trackFilter !== 'All Themes' && m.track !== trackFilter) return false;
      if (
        langFilter !== 'All Tools' &&
        !m.languages.includes(langFilter as 'Python' | 'DuckDB' | 'SQL' | 'R' | 'PyTorch')
      ) {
        return false;
      }
      return true;
    });
  }, [langFilter, trackFilter]);

  return (
    <div>
      <PageHeader
        eyebrow="Econometrics, Data Science, and AI"
        title="Reproducible Methods & Tutorials"
        description="Reproducible methodological guides pairing statistical rigor with clean code for the Nexus Data Lab study group at BiUH."
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-rule bg-paper-elevated p-4 shadow-editorial lg:flex-row lg:items-center">
          <TagFilter
            label="Theme"
            options={TRACK_FILTERS}
            selected={trackFilter}
            onChange={setTrackFilter}
          />
          <TagFilter
            label="Stack"
            options={LANG_FILTERS}
            selected={langFilter}
            onChange={setLangFilter}
          />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          {filteredMethods.map((method) => (
            <article
              key={method.id}
              className="group flex flex-col justify-between rounded-xl border border-rule bg-paper-elevated p-6 shadow-editorial transition hover:border-rule-strong"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <TrackBadge track={method.track} />
                  <span className="rounded border border-rule bg-paper-subtle px-2 py-0.5 font-mono text-[10.5px] text-ink-muted">
                    {method.difficulty}
                  </span>
                </div>

                <h2 className="mt-4 font-serif text-xl font-bold leading-snug text-ink group-hover:text-accent">
                  <Link to={`/methods/${method.slug}`}>{method.title}</Link>
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{method.summary}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {method.languages.map((lang) => (
                    <span
                      key={lang}
                      className="inline-flex items-center gap-1 rounded bg-paper-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-ink"
                    >
                      <Code2 className="h-3 w-3 text-accent" />
                      {lang}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-rule pt-4">
                <div className="flex items-center justify-between text-xs text-ink-faint">
                  <span className="line-clamp-1">{method.authors.map((a) => a.name).join(', ')}</span>
                  <span className="inline-flex shrink-0 items-center gap-1 font-mono">
                    <Clock className="h-3 w-3" />
                    {method.readingTimeMinutes}m
                  </span>
                </div>

                <Link
                  to={`/methods/${method.slug}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                >
                  <span>Open Full Technical Article &amp; Code</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
