import { useCallback, useSyncExternalStore } from 'react';

/**
 * Whether `element` has child nodes, also after the App changes them (`renderer.82`).
 * https://react.dev/reference/react/useSyncExternalStore
 * https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver
 */
export function useHasChildNodes(element: HTMLElement | undefined): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!element) {
        return () => {};
      }
      const observer = new MutationObserver(onChange);
      observer.observe(element, { childList: true });
      return () => observer.disconnect();
    },
    [element]
  );
  return useSyncExternalStore(subscribe, () => element?.hasChildNodes() ?? false);
}
