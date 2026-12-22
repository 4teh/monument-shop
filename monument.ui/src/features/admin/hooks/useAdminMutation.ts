import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { invalidate, type Resource } from '@/services/queries';
import { getApiErrorMessage } from '@/utils/apiError';

interface Options {
  invalidates: Resource[];
  errorMessage: string;
  onSuccess?: () => void;
}

/** A mutation that refreshes the given resources and shows errors as toasts. */
export const useAdminMutation = <TVariables = void>(
  mutationFn: (variables: TVariables) => Promise<unknown>,
  { invalidates, errorMessage, onSuccess }: Options,
) => useMutation({
  mutationFn,
  onSuccess: async () => {
    await invalidate(...invalidates);
    onSuccess?.();
  },
  onError: error => toast.error(getApiErrorMessage(error, errorMessage)),
});
