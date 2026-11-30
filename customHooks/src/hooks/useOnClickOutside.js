import { useEffect, useRef } from 'react';

// Calls `handler` when the user clicks or taps outside the element in `ref`.
// Typical use: close dropdowns, modals and popovers.
export function useOnClickOutside(ref, handler) {
  // Keep the latest handler in a ref so the listener doesn't need re-adding
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  });

  useEffect(() => {
    const listener = (event) => {
      if (!ref.current || ref.current.contains(event.target)) return;
      handlerRef.current(event);
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref]);
}
