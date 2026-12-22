import { useEffect, useState } from 'react';

/** State that survives navigation within the tab. */
export const useSessionState = (key: string, initial: string) => {
  const [value, setValue] = useState(() => sessionStorage.getItem(key) ?? initial);
  useEffect(() => sessionStorage.setItem(key, value), [key, value]);
  return [value, setValue] as const;
};
