import { useState } from 'react';

const read = <T extends object>(key: string, empty: T): T => {
  try {
    // Merged, so that a draft from an older version of the form has all the fields.
    return { ...empty, ...JSON.parse(sessionStorage.getItem(key) ?? '{}') as Partial<T> };
  } catch {
    return empty;
  }
};

/** Form state that survives a reload. It is gone with the tab: the form holds personal data. */
export const useSessionDraft = <T extends object>(key: string, empty: T) => {
  const [value, setValue] = useState(() => read(key, empty));

  const save = (next: T) => {
    setValue(next);
    sessionStorage.setItem(key, JSON.stringify(next));
  };

  return [value, save, () => sessionStorage.removeItem(key)] as const;
};
