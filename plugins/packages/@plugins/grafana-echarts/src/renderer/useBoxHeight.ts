import { useLayoutEffect, useState } from 'react';

/**
 * The height of a box, at least `min`, also after its content changes (`renderer.83`). Give the callback to the `ref`
 * of the box. With no box, or before the first measure, the height is `min`. A `ResizeObserver` measures the box when
 * it starts to observe it, and after each size change.
 * https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver
 */
export function useBoxHeight(min: number): [number, (node: HTMLElement | null) => void] {
  const [measured, setMeasured] = useState<number>();
  const [node, setNode] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (!node || typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(() => setMeasured(Math.ceil(node.getBoundingClientRect().height)));
    observer.observe(node);
    return () => {
      observer.disconnect();
      setMeasured(undefined);
    };
  }, [node]);
  return [node ? Math.max(min, measured ?? 0) : min, setNode];
}
