import { useEffect, useState } from 'react';

// Returns `value` only after it has stopped changing for `delay` ms.
// Typical use: wait until the user stops typing before calling a search API.
export function useDebounce(value, delay = 500) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id); // each change cancels the previous timer
  }, [value, delay]);

  return debounced;
}
