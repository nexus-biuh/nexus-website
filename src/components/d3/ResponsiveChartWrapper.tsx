import type { ReactNode } from 'react';
import { useResizeObserver } from '../../hooks/useResizeObserver';

interface ResponsiveChartWrapperProps {
  title?: string;
  subtitle?: string;
  legend?: ReactNode;
  footerNote?: string;
  minHeight?: number;
  className?: string;
  children: (width: number) => ReactNode;
}

export function ResponsiveChartWrapper({
  title,
  subtitle,
  legend,
  footerNote,
  minHeight = 360,
  className = '',
  children,
}: ResponsiveChartWrapperProps) {
  const { containerRef, dimensions } = useResizeObserver<HTMLDivElement>(760, minHeight);

  return (
    <div
      className={`flex flex-col rounded-xl border border-rule bg-paper-elevated p-4 shadow-editorial sm:p-5 ${className}`}
    >
      {(title || legend) && (
        <div className="mb-3 flex flex-col justify-between gap-2 border-b border-rule pb-3 sm:flex-row sm:items-center">
          <div>
            {title && <h3 className="font-serif text-base font-semibold text-ink">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>}
          </div>
          {legend && <div className="flex flex-wrap items-center gap-3 text-xs">{legend}</div>}
        </div>
      )}

      <div
        ref={containerRef}
        className="relative w-full select-none"
        style={{ minHeight: `${minHeight}px` }}
      >
        {children(dimensions.width)}
      </div>

      {footerNote && (
        <p className="mt-3 border-t border-rule pt-2.5 font-mono text-[11px] text-ink-faint">
          {footerNote}
        </p>
      )}
    </div>
  );
}

