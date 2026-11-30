import type { MethodArticle, ResearchTrack } from '../types';
import { parseFrontmatterMarkdown } from '../utils/frontmatter';

const rawMethodModules = import.meta.glob('../content/methods/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

function parseMethodModule(filePath: string, rawContent: string): MethodArticle {
  const { attributes, body, toc } = parseFrontmatterMarkdown(rawContent);

  const authorNames = Array.isArray(attributes.authorNames) ? attributes.authorNames : [];
  const authorIds = Array.isArray(attributes.authorIds) ? attributes.authorIds : [];
  const authorRoles = Array.isArray(attributes.authorRoles) ? attributes.authorRoles : [];

  const authors = authorNames.map((name, idx) => ({
    name,
    memberId: authorIds[idx] ?? 'guilherme-viegas',
    role: authorRoles[idx] ?? 'Researcher — BiUH',
  }));

  const rawLanguages = Array.isArray(attributes.languages) ? attributes.languages : ['Python'];
  const difficulty: MethodArticle['difficulty'] =
    attributes.difficulty === 'Advanced'
      ? 'Advanced'
      : attributes.difficulty === 'Foundational'
        ? 'Foundational'
        : 'Intermediate';

  return {
    id: String(attributes.id ?? filePath),
    slug: String(attributes.slug ?? filePath.split('/').pop()?.replace(/\.md$/, '') ?? 'method'),
    title: String(attributes.title ?? 'Untitled Method Note'),
    subtitle: String(attributes.subtitle ?? ''),
    publishedAt: String(attributes.publishedAt ?? '2026-10-01'),
    readingTimeMinutes: Number(attributes.readingTimeMinutes ?? 10),
    difficulty,
    track: (attributes.track as ResearchTrack) ?? 'Data Science & Engineering',
    languages: rawLanguages as ('Python' | 'DuckDB' | 'SQL' | 'R' | 'PyTorch')[],
    authors,
    summary: String(attributes.summary ?? ''),
    reproducibilityRepo: String(attributes.reproducibilityRepo ?? 'https://github.com/nexus-biuh'),
    toc,
    bodyMarkdown: body,
    featured: Boolean(attributes.featured),
  };
}

export const METHODS: MethodArticle[] = Object.entries(rawMethodModules)
  .map(([path, raw]) => parseMethodModule(path, raw))
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
