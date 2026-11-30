import type { BlogPostEntry } from '../types';
import { parseFrontmatterMarkdown } from '../utils/frontmatter';

const rawBlogModules = import.meta.glob('../content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function parseBlogModule(filePath: string, rawContent: string): BlogPostEntry {
  const { attributes, body } = parseFrontmatterMarkdown(rawContent);

  const validCategory: BlogPostEntry['category'] =
    attributes.category === 'Research Showcase (WIP)' ||
    attributes.category === 'Infrastructure & ML Tooling'
      ? attributes.category
      : 'Study Group Overview';

  return {
    id: String(attributes.id ?? filePath),
    slug: String(attributes.slug ?? filePath.split('/').pop()?.replace(/\.md$/, '') ?? 'post'),
    title: String(attributes.title ?? 'Untitled Dispatch'),
    subtitle: String(attributes.subtitle ?? ''),
    publishedAt: String(attributes.publishedAt ?? '2026-10-01'),
    category: validCategory,
    readingTimeMinutes: Number(attributes.readingTimeMinutes ?? 6),
    authorName: String(attributes.authorName ?? 'Guilherme Viegas'),
    authorMemberId: String(attributes.authorMemberId ?? 'guilherme-viegas'),
    authorRole: String(attributes.authorRole ?? 'Lab Lead — BiUH'),
    excerpt: String(attributes.excerpt ?? ''),
    tags: Array.isArray(attributes.tags) ? attributes.tags : [],
    bodyMarkdown: body,
    featured: Boolean(attributes.featured),
  };
}

export const BLOG_POSTS: BlogPostEntry[] = Object.entries(rawBlogModules)
  .map(([path, raw]) => parseBlogModule(path, raw))
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
