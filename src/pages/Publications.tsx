import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import {
  BookOpen,
  Check,
  ExternalLink,
  FileText,
  FlaskConical,
  GitBranch,
  Quote,
  Search,
} from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { BibtexModal } from '../components/ui/BibtexModal';
import { MathRenderer } from '../components/ui/MathRenderer';
import { TrackBadge } from '../components/ui/StatusBadge';
import { TagFilter } from '../components/ui/TagFilter';
import { PUBLICATIONS } from '../data/publications';
import type { Publication, ResearchTrack } from '../types';

const TRACK_OPTIONS: readonly ('All Themes' | ResearchTrack)[] = [
  'All Themes',
  'Econometrics & Economics',
  'Supply Chains & Comex',
  'ML, Neural Nets & AI',
  'Data Science & Engineering',
];

export function Publications() {
  const [selectedTrack, setSelectedTrack] = useState<'All Themes' | ResearchTrack>('All Themes');
  const [query, setQuery] = useState('');
  const [bibtexModalPub, setBibtexModalPub] = useState<Publication | null>(null);
  const [quickCopiedId, setQuickCopiedId] = useState<string | null>(null);

  const filteredPublications = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PUBLICATIONS.filter((pub) => {
      if (selectedTrack !== 'All Themes' && pub.track !== selectedTrack) return false;
      if (!q) return true;
      return (
        pub.title.toLowerCase().includes(q) ||
        pub.abstract.toLowerCase().includes(q) ||
        pub.venue.toLowerCase().includes(q) ||
        pub.authors.some((a) => a.toLowerCase().includes(q)) ||
        pub.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, selectedTrack]);

  const handleQuickCopyBibtex = async (pub: Publication) => {
    try {
      await navigator.clipboard.writeText(pub.bibtex);
      setQuickCopiedId(pub.id);
      window.setTimeout(() => setQuickCopiedId(null), 1800);
    } catch {
      setBibtexModalPub(pub);
    }
  };

  const renderPublicationCard = (pub: Publication) => {
    const isWip = pub.collection === 'student-wip' || pub.statusLabel.includes('Coming Soon');

    return (
      <article
        key={pub.id}
        className="rounded-xl border border-rule bg-paper-elevated p-6 shadow-editorial transition hover:border-rule-strong"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <TrackBadge track={pub.track} />
            <span className="rounded-md border border-rule bg-paper-subtle px-2.5 py-0.5 font-mono text-[11px] text-ink-muted">
              {pub.type}
            </span>
            <span
              className={clsx(
                'rounded-md border px-2.5 py-0.5 font-mono text-[11px] font-semibold',
                isWip
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
              )}
            >
              {pub.statusLabel}
            </span>
          </div>
          <span className="font-mono text-sm font-bold text-ink">{pub.year}</span>
        </div>

        <h3 className="mt-3 font-serif text-xl font-bold leading-snug text-ink sm:text-2xl">
          {pub.title}
        </h3>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="font-semibold text-ink">{pub.authors.join(', ')}</span>
          {pub.advisor && <span className="text-xs text-ink-muted">· Guided by {pub.advisor}</span>}
        </div>
        <p className="mt-0.5 text-xs italic text-ink-faint">{pub.venue}</p>

        <p className="mt-3.5 text-sm leading-relaxed text-ink/90">{pub.abstract}</p>

        {pub.keyEquationLatex && (
          <div className="mt-4">
            <p className="font-mono text-[10.5px] uppercase tracking-wider text-ink-faint">
              Core Empirical Specification / Estimator
            </p>
            <MathRenderer latex={pub.keyEquationLatex} displayMode className="my-2" />
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {pub.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-rule bg-paper-subtle px-2 py-0.5 font-mono text-[11px] text-ink-muted"
            >
              #{tag}
            </span>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            {pub.links.external && (
              <a
                href={pub.links.external}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper-subtle px-3 py-1.5 text-ink transition hover:border-accent hover:text-accent"
              >
                <BookOpen className="h-3.5 w-3.5 text-accent" />
                Open Publication
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            )}
            {pub.links.doi && (
              <a
                href={pub.links.doi}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper-subtle px-3 py-1.5 text-ink transition hover:border-accent hover:text-accent"
              >
                DOI Record
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            )}
            {pub.links.pdf && (
              <a
                href={pub.links.pdf}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper-subtle px-3 py-1.5 text-ink transition hover:border-accent hover:text-accent"
              >
                <FileText className="h-3.5 w-3.5 text-accent" />
                PDF Poster
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            )}
            {pub.links.workbench && (
              <Link
                to={pub.links.workbench}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper-subtle px-3 py-1.5 text-ink transition hover:border-accent hover:text-accent"
              >
                <FlaskConical className="h-3.5 w-3.5 text-accent" />
                Related Lab Workbench
              </Link>
            )}
            {pub.links.github && (
              <a
                href={pub.links.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper-subtle px-3 py-1.5 text-ink transition hover:border-accent hover:text-accent"
              >
                <GitBranch className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Study Group GitHub
                <ExternalLink className="h-3 w-3 opacity-60" />
              </a>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleQuickCopyBibtex(pub)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper-subtle px-3 py-1.5 font-mono text-xs font-medium text-ink transition hover:border-rule-strong"
            >
              {quickCopiedId === pub.id ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">BibTeX Copied!</span>
                </>
              ) : (
                <>
                  <Quote className="h-3.5 w-3.5 text-accent" />
                  <span>Copy BibTeX</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setBibtexModalPub(pub)}
              className="rounded-lg bg-blue-600 px-3 py-1.5 font-mono text-xs font-medium text-white transition hover:bg-blue-700"
            >
              View .bib
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div>
      <PageHeader
        eyebrow="Academic Output"
        title="Publications & Research"
        description="Peer-reviewed articles, theses, working papers, and ongoing research from Nexus Data Lab."
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Theme & Search Filter Bar */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-rule bg-paper-elevated p-4 shadow-editorial lg:flex-row lg:items-center">
          <TagFilter
            label="Theme"
            options={TRACK_OPTIONS}
            selected={selectedTrack}
            onChange={setSelectedTrack}
          />
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-faint" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, author, ECI, GWR, Comex..."
              className="w-full rounded-lg border border-rule bg-paper py-1.5 pl-9 pr-3 text-xs text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        <p className="mt-4 font-mono text-xs text-ink-muted">
          Showing <strong>{filteredPublications.length}</strong> of {PUBLICATIONS.length} publications
        </p>

        <div className="mt-5 space-y-5">
          {filteredPublications.map(renderPublicationCard)}
        </div>

        {filteredPublications.length === 0 && (
          <div className="mt-6 rounded-xl border border-rule bg-paper-elevated p-10 text-center text-sm text-ink-muted">
            No publications match the selected filters.
          </div>
        )}
      </div>

      <BibtexModal publication={bibtexModalPub} onClose={() => setBibtexModalPub(null)} />
    </div>
  );
}
