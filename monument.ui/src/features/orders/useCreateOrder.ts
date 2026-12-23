import { useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { createOrder } from '@/services/api/orders.api';
import { invalidate } from '@/services/queries';
import type { CreateOrderRequest, OrderTracking } from '@/types/models';

// Not randomUUID: it is missing on pages opened over plain HTTP.
const createKey = () => crypto.getRandomValues(new Uint32Array(4)).join('-');

/** Sending the same order again, for example after a timeout, does not create a second one. */
export const useCreateOrder = (onSuccess: (order: OrderTracking) => void | Promise<void>) => {
  const last = useRef({ body: '', key: '' });

  return useMutation({
    mutationFn: (order: CreateOrderRequest) => {
      // Without the total: after a lost response and a price change it is still the same order.
      const body = JSON.stringify({ ...order, expectedTotal: undefined });
      if (body !== last.current.body) last.current = { body, key: createKey() };
      return createOrder(order, last.current.key);
    },
    onSuccess,
    // The catalog may be outdated: the next attempt has to show current prices.
    onError: error => (isAxiosError(error) && error.response?.status === 400 ? invalidate('products') : undefined),
  });
};
