import { useCurrentUser } from '@/services/queries';

/** Hides what the API would refuse to a manager. */
export const useIsAdmin = () => useCurrentUser().data?.role === 'admin';
