import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { startPayment } from '@/services/api/payments.api';
import { getApiErrorMessage } from '@/utils/apiError';

/** What the customer needs to find the order again. */
export interface OrderKey {
  number: string;
  phone: string;
}

/** Opens the payment page of the order. */
export const useStartPayment = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ number, phone }: OrderKey) => startPayment(number, phone),
    onSuccess: (url, order) => {
      // The page of a real payment service is on another site.
      if (url.startsWith('/')) navigate(url, { state: order, replace: true });
      else window.location.assign(url);
    },
    onError: error => toast.error(getApiErrorMessage(error, 'Не вдалося відкрити оплату. Спробуйте ще раз.')),
  });
};
