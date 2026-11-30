import { useEffect, useState } from 'react';
import { Check, Copy, Download, Quote, X } from 'lucide-react';
import type { Publication } from '../../types';

interface BibtexModalProps {
  publication: Publication | null;
  onClose: () => void;
}

export function BibtexModal({ publication, onClose }: BibtexModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
    if (!publication) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [publication, onClose]);

  if (!publication) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(publication.bibtex);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadBib = () => {
    const blob = new Blob([publication.bibtex + '\n'], { type: 'application/x-bibtex' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${publication.slug}.bib`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bibtex-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-rule bg-paper-elevated shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-rule px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10 text-accent">
              <Quote className="h-4 w-4" />
            </div>
            <div>
              <h3 id="bibtex-modal-title" className="font-serif text-lg font-semibold text-ink">
                BibTeX Citation Record
              </h3>
              <p className="line-clamp-1 text-xs text-ink-muted">{publication.title}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-ink-muted transition hover:bg-paper-subtle hover:text-ink"
            aria-label="Close BibTeX modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
            <code>{publication.bibtex}</code>
          </pre>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-ink-muted">
              UTF-8 LaTeX/BibTeX escaped entry ready for Overleaf &amp; Zotero
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadBib}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper-subtle px-3 py-1.5 text-xs font-medium text-ink transition hover:border-rule-strong"
              >
                <Download className="h-3.5 w-3.5" />
                Download .bib
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Copied to Clipboard
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy BibTeX
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

