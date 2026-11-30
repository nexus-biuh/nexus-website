import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { slugifyHeading } from '../../utils/frontmatter';
import { CodeBlock } from './CodeBlock';
import { MathRenderer } from './MathRenderer';

interface MarkdownArticleProps {
  markdown: string;
}

/**
 * Renders inline formatting: `$latex$`, `` `code` ``, `**bold**`, `*italic*`, and `[label](url)`.
 */
function renderInlineTokens(text: string): ReactNode[] {
  const tokenRegex =
    /(\$[^$\n]+\$|`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]]+\]\([^)]+\))/g;

  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (!part) return null;

    if (part.startsWith('$') && part.endsWith('$') && part.length > 2) {
      return <MathRenderer key={idx} latex={part.slice(1, -1)} />;
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded border border-rule bg-paper-subtle px-1.5 py-0.5 font-mono text-[0.86em] text-ink"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {renderInlineTokens(part.slice(2, -2))}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {renderInlineTokens(part.slice(1, -1))}
        </em>
      );
    }

    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (href.startsWith('/')) {
        return (
          <Link
            key={idx}
            to={href}
            className="font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={idx}
          href={href}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
        >
          {label}
        </a>
      );
    }

    return <span key={idx}>{part}</span>;
  });
}

export function MarkdownArticle({ markdown }: MarkdownArticleProps) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const elements: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced Code Block
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim() || 'text';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // consume closing ```
      elements.push(
        <CodeBlock key={`code-${i}`} language={language} code={codeLines.join('\n')} />,
      );
      continue;
    }

    // Display Math Block $$ ... $$
    if (trimmed.startsWith('$$')) {
      if (trimmed.endsWith('$$') && trimmed.length > 4) {
        elements.push(
          <MathRenderer key={`math-${i}`} latex={trimmed.slice(2, -2)} displayMode />,
        );
        i += 1;
        continue;
      }
      const mathLines: string[] = [];
      if (trimmed.length > 2) mathLines.push(trimmed.slice(2));
      i += 1;
      while (i < lines.length && !lines[i].trim().endsWith('$$')) {
        mathLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        const closing = lines[i].trim().slice(0, -2);
        if (closing) mathLines.push(closing);
        i += 1;
      }
      elements.push(
        <MathRenderer key={`math-${i}`} latex={mathLines.join('\n')} displayMode />,
      );
      continue;
    }

    // H2
    if (trimmed.startsWith('## ')) {
      const headingText = trimmed.slice(3).trim();
      const id = slugifyHeading(headingText);
      elements.push(
        <h2
          key={`h2-${i}`}
          id={id}
          className="mt-10 scroll-mt-24 border-b border-rule pb-2 font-serif text-2xl font-semibold tracking-tight text-ink"
        >
          {renderInlineTokens(headingText)}
        </h2>,
      );
      i += 1;
      continue;
    }

    // H3
    if (trimmed.startsWith('### ')) {
      const headingText = trimmed.slice(4).trim();
      const id = slugifyHeading(headingText);
      elements.push(
        <h3
          key={`h3-${i}`}
          id={id}
          className="mt-7 scroll-mt-24 font-serif text-xl font-semibold text-ink"
        >
          {renderInlineTokens(headingText)}
        </h3>,
      );
      i += 1;
      continue;
    }

    // Ordered List
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      elements.push(
        <ol
          key={`ol-${i}`}
          className="my-4 list-decimal space-y-2.5 pl-6 text-[15.5px] leading-relaxed text-ink/90"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInlineTokens(item)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Unordered List
    if (trimmed.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2));
        i += 1;
      }
      elements.push(
        <ul
          key={`ul-${i}`}
          className="my-4 list-disc space-y-2 pl-6 text-[15.5px] leading-relaxed text-ink/90"
        >
          {items.map((item, idx) => (
            <li key={idx} className="pl-1">
              {renderInlineTokens(item)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Standard Paragraph (collect contiguous lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('$$') &&
      !lines[i].trim().startsWith('## ') &&
      !lines[i].trim().startsWith('### ') &&
      !lines[i].trim().startsWith('- ') &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }

    elements.push(
      <p key={`p-${i}`} className="my-4 text-[16px] leading-[1.8] text-ink/90">
        {renderInlineTokens(paraLines.join(' '))}
      </p>,
    );
  }

  return <div className="max-w-none">{elements}</div>;
}

