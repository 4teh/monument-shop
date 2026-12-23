import { useEffect } from 'react';
import { useBlocker } from 'react-router-dom';

let hasUnsavedChanges = false;

const warnBeforeUnload = (e: BeforeUnloadEvent) => {
  if (hasUnsavedChanges) e.preventDefault();
};

/** While the form is dirty, the browser asks before closing the page and the panel asks before leaving the form. */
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

/** Asks before every change of the address: links, tabs, back and forward. */
export const useLeaveConfirmation = () => {
  useBlocker(({ currentLocation, nextLocation }) => {
    const isSamePage = currentLocation.pathname === nextLocation.pathname && currentLocation.search === nextLocation.search;
    return !isSamePage && !confirmLeave();
  });
};
