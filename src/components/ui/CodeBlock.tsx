import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  compact?: boolean;
}

const KEYWORD_PATTERN =
  /\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|LIMIT|WITH|AS|INNER JOIN|LEFT JOIN|ON|AND|OR|IN|NOT|DISTINCT|PARTITION BY|OVER|ROUND|SUM|AVG|COUNT|CASE|WHEN|THEN|ELSE|END|INSTALL|LOAD|SET|import|from|def|return|class|if|else|for|in|try|except|raise|async|await|const|let|export|function|interface|type|library)\b/g;

function highlightCodeLine(line: string): string {
  const escaped = line
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Preserve full-line comments cleanly
  if (/^\s*(#|--)(\s|$)/.test(escaped)) {
    return `<span class="text-slate-400 italic">${escaped}</span>`;
  }

  return escaped
    .replace(
      /('[^']*'|&quot;[^&]*&quot;|"[^"]*")/g,
      '<span class="text-emerald-300">$1</span>',
    )
    .replace(KEYWORD_PATTERN, '<span class="text-sky-300 font-medium">$1</span>')
    .replace(/\b(\d+(\.\d+)?)\b/g, '<span class="text-amber-300">$1</span>');
}

export function CodeBlock({ code, language = 'sql', title, compact = false }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const trimmed = code.trim();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trimmed);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback noop if clipboard restricted
    }
  };

  const lines = trimmed.split('\n');

  return (
    <div className="my-4 overflow-hidden rounded-lg border border-slate-800 bg-slate-950 text-slate-100 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-800/90 bg-slate-900/90 px-3.5 py-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Terminal className="h-3.5 w-3.5 text-sky-400" />
          <span className="font-mono uppercase tracking-wider text-slate-300">
            {title ?? language}
          </span>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-800/80 px-2 py-1 font-mono text-[11px] text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
          aria-label="Copy code snippet"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 text-slate-400" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre
        className={`overflow-x-auto font-mono leading-relaxed ${
          compact ? 'p-3 text-xs' : 'p-4 text-[13px]'
        }`}
      >
        <code>
          {lines.map((line, i) => (
            <div key={i} className="table-row">
              {!compact && (
                <span className="table-cell select-none pr-4 text-right text-[11px] text-slate-600">
                  {i + 1}
                </span>
              )}
              <span
                className="table-cell whitespace-pre"
                dangerouslySetInnerHTML={{ __html: highlightCodeLine(line) || ' ' }}
              />
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}

