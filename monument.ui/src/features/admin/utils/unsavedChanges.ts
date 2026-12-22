import { useEffect } from 'react';

let hasUnsavedChanges = false;

const warnBeforeUnload = (e: BeforeUnloadEvent) => {
  if (hasUnsavedChanges) e.preventDefault();
};

/** While the form is dirty, the browser asks before closing the page and confirmLeave asks inside the panel. */
export const useUnsavedChanges = (isDirty: boolean) => {
  useEffect(() => {
    if (!isDirty) return;

    hasUnsavedChanges = true;
    window.addEventListener('beforeunload', warnBeforeUnload);
    return () => {
      hasUnsavedChanges = false;
      window.removeEventListener('beforeunload', warnBeforeUnload);
    };
  }, [isDirty]);
};

export const confirmLeave = () => {
  if (hasUnsavedChanges && !window.confirm('Є незбережені зміни. Вийти без збереження?')) return false;
  hasUnsavedChanges = false;
  return true;
};
