import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, ExternalLink, GitBranch, ListTree, Users } from 'lucide-react';
import { MarkdownArticle } from '../components/ui/MarkdownArticle';
import { TrackBadge } from '../components/ui/StatusBadge';
import { METHODS } from '../data/methods';

export function MethodDetail() {
  const { slug } = useParams<{ slug: string }>();
  const article = METHODS.find((m) => m.slug === slug);

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-serif text-2xl font-bold text-ink">Method Article Not Found</h1>
        <p className="mt-2 text-sm text-ink-muted">
          The requested technical note could not be located in <code>src/content/methods/</code>.
        </p>
        <Link
          to="/methods"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Methods Library
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="border-b border-rule bg-paper-subtle/50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            to="/methods"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-accent hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Methods Notes
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <TrackBadge track={article.track} />
            <span className="rounded border border-rule bg-paper-elevated px-2 py-0.5 font-mono text-xs text-ink-muted">
              {article.difficulty}
            </span>
            {article.languages.map((lang) => (
              <span
                key={lang}
                className="rounded bg-blue-600/10 px-2 py-0.5 font-mono text-xs font-medium text-blue-700 dark:text-blue-300"
              >
                {lang}
              </span>
            ))}
          </div>

          <h1 className="mt-4 max-w-4xl font-serif text-3xl font-bold leading-tight text-ink sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-muted sm:text-lg">
            {article.subtitle}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-accent" />
              Published {article.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-accent" />
              {article.readingTimeMinutes} min read
            </span>
            <a
              href={article.reproducibilityRepo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-accent hover:underline"
            >
              <GitBranch className="h-3.5 w-3.5" />
              Replication Repository
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Article Body */}
          <article className="lg:col-span-8">
            <div className="rounded-2xl border border-rule bg-paper-elevated p-6 shadow-editorial sm:p-9">
              <MarkdownArticle markdown={article.bodyMarkdown} />
            </div>
          </article>

          {/* Sticky Sidebar: Table of Contents + Authors */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              <div className="rounded-xl border border-rule bg-paper-elevated p-5 shadow-editorial">
                <div className="flex items-center gap-2 border-b border-rule pb-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                  <ListTree className="h-4 w-4 text-accent" />
                  <span>Table of Contents</span>
                </div>
                <ul className="mt-3 space-y-2 text-xs">
                  {article.toc.map((item) => (
                    <li key={item.id} className={item.level === 3 ? 'pl-3.5' : ''}>
                      <a
                        href={`#${item.id}`}
                        className="block leading-snug text-ink-muted transition hover:text-accent"
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-rule bg-paper-elevated p-5 shadow-editorial">
                <div className="flex items-center gap-2 border-b border-rule pb-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                  <Users className="h-4 w-4 text-accent" />
                  <span>Contributing Authors</span>
                </div>
                <div className="mt-3 space-y-3">
                  {article.authors.map((author) => (
                    <div key={author.name} className="flex items-center justify-between gap-2">
                      <div>
                        <Link
                          to="/members"
                          className="text-sm font-semibold text-ink hover:text-accent"
                        >
                          {author.name}
                        </Link>
                        <p className="text-xs text-ink-muted">{author.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

