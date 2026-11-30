import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import { MarkdownArticle } from '../components/ui/MarkdownArticle';
import { BLOG_POSTS } from '../data/blog';

export function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const post = BLOG_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-serif text-2xl font-bold text-ink">Blog Dispatch Not Found</h1>
        <Link
          to="/blog"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to Blog
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="border-b border-rule bg-paper-subtle/50">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-accent hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Journal Dispatches
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-3 font-mono text-xs text-ink-muted">
            <span className="rounded bg-accent-soft px-2.5 py-0.5 font-semibold text-accent">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {post.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.readingTimeMinutes} min read
            </span>
          </div>

          <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-ink sm:text-4xl">
            {post.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-muted sm:text-lg">
            {post.subtitle}
          </p>

          <div className="mt-5 inline-flex items-center gap-2 text-sm text-ink">
            <User className="h-4 w-4 text-accent" />
            <Link to="/members" className="font-semibold hover:text-accent">
              {post.authorName}
            </Link>
            <span className="text-ink-muted">· {post.authorRole}</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6 lg:px-8">
        <article className="rounded-2xl border border-rule bg-paper-elevated p-6 shadow-editorial sm:p-10">
          <MarkdownArticle markdown={post.bodyMarkdown} />

          <div className="mt-8 flex flex-wrap gap-2 border-t border-rule pt-5">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded border border-rule bg-paper-subtle px-2.5 py-1 font-mono text-xs text-ink-muted"
              >
                #{tag}
              </span>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}

