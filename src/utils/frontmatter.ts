import type { MethodTocItem } from '../types';

export interface ParsedMarkdownDocument {
  attributes: Record<string, string | string[] | boolean | number>;
  body: string;
  toc: MethodTocItem[];
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*$\\{}()[\]]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Lightweight, browser-safe YAML frontmatter + heading TOC extractor
 * Enables zero-rewrite Git PR publishing by dropping `.md` files into `src/content/`.
 */
export function parseFrontmatterMarkdown(raw: string): ParsedMarkdownDocument {
  const normalized = raw.replace(/\r\n/g, '\n').trim();
  const attributes: Record<string, string | string[] | boolean | number> = {};
  let body = normalized;

  if (normalized.startsWith('---\n')) {
    const closingIdx = normalized.indexOf('\n---\n', 4);
    if (closingIdx !== -1) {
      const yamlBlock = normalized.slice(4, closingIdx);
      body = normalized.slice(closingIdx + 5).trim();

      for (const rawLine of yamlBlock.split('\n')) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const colonIdx = line.indexOf(':');
        if (colonIdx === -1) continue;

        const key = line.slice(0, colonIdx).trim();
        let val = line.slice(colonIdx + 1).trim();

        if (val.startsWith('[') && val.endsWith(']')) {
          const inner = val.slice(1, -1).trim();
          attributes[key] = inner
            ? inner.split(',').map((item) => item.trim().replace(/^['"]|['"]$/g, ''))
            : [];
        } else if (val === 'true' || val === 'false') {
          attributes[key] = val === 'true';
        } else if (/^-?\d+(\.\d+)?$/.test(val)) {
          attributes[key] = Number(val);
        } else {
          attributes[key] = val.replace(/^['"]|['"]$/g, '');
        }
      }
    }
  }

  // Extract ## and ### headings outside fenced code blocks for the reader Table of Contents
  const toc: MethodTocItem[] = [];
  let inCodeFence = false;
  for (const line of body.split('\n')) {
    if (line.trim().startsWith('```')) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;

    const h2Match = /^##\s+(.+)$/.exec(line.trim());
    if (h2Match) {
      const title = h2Match[1].trim();
      toc.push({ id: slugifyHeading(title), title, level: 2 });
      continue;
    }
    const h3Match = /^###\s+(.+)$/.exec(line.trim());
    if (h3Match) {
      const title = h3Match[1].trim();
      toc.push({ id: slugifyHeading(title), title, level: 3 });
    }
  }

  return { attributes, body, toc };
}

