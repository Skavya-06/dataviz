import { css } from '@emotion/css';
import React, { useLayoutEffect, useRef } from 'react';

interface Props {
  /** `toolbarStart` of the App. The App owns it and its children (`renderer.84`). */
  element: HTMLElement;
}

// `renderer.81`: the slot gives up width first, and cuts what does not fit.
const slotClass = css({
  display: 'flex',
  alignItems: 'center',
  flexGrow: 0,
  flexShrink: 1,
  minWidth: 0,
  overflow: 'hidden',
});

/**
 * Shows the element of the App at the start of the toolbar (`renderer.81`). It moves the element in, also from another
 * place in the document (`renderer.84`), and takes it out on unmount (`renderer.86`). It does not change the element.
 * https://react.dev/reference/react/useLayoutEffect
 */
export const ToolbarSlot = ({ element }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const slot = ref.current;
    if (!slot) {
      return;
    }
    slot.appendChild(element);
    return () => {
      if (element.parentNode === slot) {
        slot.removeChild(element);
      }
    };
  }, [element]);
  return <div ref={ref} className={slotClass} data-testid="renderer-toolbar-start" />;
};
