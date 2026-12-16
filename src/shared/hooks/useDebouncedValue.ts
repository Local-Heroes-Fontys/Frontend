import { useEffect, useState } from 'react';

/**
 * The value, but only once it has stopped changing for `delay` ms: for a search field, so the list
 * loads once after typing instead of for every letter. The field itself keeps the live value.
 */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
