import { useCallback, useState } from 'react';

// Boolean on/off state: modals, dropdowns, dark mode, show password
export function useToggle(initial = false) {
  const [value, setValue] = useState(initial);
  const toggle = useCallback(() => setValue((v) => !v), []);
  return [value, toggle, setValue];
}
