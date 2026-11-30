import { useEffect, useRef } from 'react';

// Returns the value from the previous render.
export function usePrevious(value) {
  const ref = useRef();
  useEffect(() => {
    ref.current = value; // runs after render, so during render we still see the old one
  }, [value]);
  return ref.current;
}
