import { useEffect, useState } from 'react';

/** The value after it has stopped changing, for requests that follow typing. */
export const useDebounced = <T,>(value: T, delay = 300) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
};
