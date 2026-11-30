import { useEffect, useRef, useState } from 'react';

export interface ContainerDimensions {
  width: number;
  height: number;
}

/**
 * Observes a responsive D3 wrapper element and reports pixel width & height changes
 * so SVG charts re-layout cleanly on window resize or drawer toggles.
 */
export function useResizeObserver<T extends HTMLElement = HTMLDivElement>(
  defaultWidth = 720,
  defaultHeight = 380,
) {
  const containerRef = useRef<T | null>(null);
  const [dimensions, setDimensions] = useState<ContainerDimensions>({
    width: defaultWidth,
    height: defaultHeight,
  });

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const updateSize = (width: number, height: number) => {
      const roundedW = Math.max(240, Math.floor(width));
      const roundedH = Math.max(160, Math.floor(height));
      setDimensions((prev) =>
        prev.width === roundedW && prev.height === roundedH
          ? prev
          : { width: roundedW, height: roundedH },
      );
    };

    const rect = element.getBoundingClientRect();
    if (rect.width > 0) {
      updateSize(rect.width, rect.height || defaultHeight);
    }

    if (typeof ResizeObserver === 'undefined') {
      const handleWindowResize = () => {
        const nextRect = element.getBoundingClientRect();
        if (nextRect.width > 0) {
          updateSize(nextRect.width, nextRect.height || defaultHeight);
        }
      };
      window.addEventListener('resize', handleWindowResize);
      return () => window.removeEventListener('resize', handleWindowResize);
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width > 0) {
        updateSize(width, height || defaultHeight);
      }
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [defaultHeight]);

  return { containerRef, dimensions };
}

