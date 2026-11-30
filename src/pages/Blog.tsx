import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, User } from 'lucide-react';
import { PageHeader } from '../components/layout/PageHeader';
import { TagFilter } from '../components/ui/TagFilter';
import { BLOG_POSTS } from '../data/blog';
import type { BlogPostEntry } from '../types';

const CATEGORY_OPTIONS: readonly ('All Posts' | BlogPostEntry['category'])[] = [
  'All Posts',
  'Study Group Overview',
  'Research Showcase (WIP)',
  'Infrastructure & ML Tooling',
];

export function Blog() {
  const [category, setCategory] = useState<(typeof CATEGORY_OPTIONS)[number]>('All Posts');

  const filteredPosts = useMemo(() => {
    if (category === 'All Posts') return BLOG_POSTS;
    return BLOG_POSTS.filter((p) => p.category === category);
  }, [category]);

  const leadPost = filteredPosts[0];
  const restPosts = filteredPosts.slice(1);

  return (
    <div>
      <PageHeader
        eyebrow="Member Voices & Field Notes"
        title="Nexus Data Lab Blog"
        description="A space for Nexus members to share their experiences across research and publishing journeys, conferences, presentations, member testimonials, and group events."
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-rule bg-paper-elevated p-4 shadow-editorial">
          <TagFilter
            label="Category"
            options={CATEGORY_OPTIONS}
            selected={category}
            onChange={setCategory}
          />
        </div>

        {leadPost && (
          <article className="mt-6 rounded-2xl border border-rule bg-paper-elevated p-6 shadow-editorial sm:p-9">
            <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-ink-muted">
              <span className="rounded-md bg-accent-soft px-2.5 py-0.5 font-semibold text-accent">
                {leadPost.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {leadPost.publishedAt}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {leadPost.readingTimeMinutes} min read
              </span>
            </div>

            <h2 className="mt-4 max-w-3xl font-serif text-2xl font-bold leading-snug text-ink sm:text-3xl">
              <Link to={`/blog/${leadPost.slug}`} className="hover:text-accent">
                {leadPost.title}
              </Link>
            </h2>

            <p className="mt-2 max-w-3xl text-base text-ink-muted">{leadPost.subtitle}</p>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink/90">{leadPost.excerpt}</p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4">
              <div className="inline-flex items-center gap-2 text-xs text-ink-muted">
                <User className="h-3.5 w-3.5 text-accent" />
                <strong className="text-ink">{leadPost.authorName}</strong>
                <span>· {leadPost.authorRole}</span>
              </div>

              <Link
                to={`/blog/${leadPost.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
              >
                <span>Read Full Post</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        )}

        {restPosts.length > 0 && (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {restPosts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col justify-between rounded-xl border border-rule bg-paper-elevated p-6 shadow-editorial transition hover:border-rule-strong"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-ink-faint">
                    <span className="rounded border border-rule bg-paper-subtle px-2 py-0.5 text-ink-muted">
                      {post.category}
                    </span>
                    <span>
                      {post.publishedAt} · {post.readingTimeMinutes}m
                    </span>
                  </div>

                  <h3 className="mt-3.5 font-serif text-xl font-bold leading-snug text-ink">
                    <Link to={`/blog/${post.slug}`} className="hover:text-accent">
                      {post.title}
                    </Link>
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{post.excerpt}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-paper-subtle px-2 py-0.5 font-mono text-[10.5px] text-ink-faint"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-rule pt-4 text-xs">
                  <span className="font-medium text-ink">
                    {post.authorName}{' '}
                    <span className="font-normal text-ink-faint">· {post.authorRole}</span>
                  </span>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
                  >
                    Read <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
