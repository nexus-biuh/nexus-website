import katex from 'katex';

interface MathRendererProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export function MathRenderer({ latex, displayMode = false, className = '' }: MathRendererProps) {
  const html = katex.renderToString(latex.trim(), {
    displayMode,
    throwOnError: false,
    strict: 'ignore',
  });

  if (displayMode) {
    return (
      <div
        className={`my-5 overflow-x-auto rounded-lg border border-rule bg-paper-subtle/70 px-4 py-3 text-center text-ink ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

