import { useRef } from 'react';
import { useMutation } from '@tanstack/react-query';
import { createOrder } from '@/services/api/orders.api';
import type { CreateOrderRequest, OrderTracking } from '@/types/models';

// Not randomUUID: it is missing on pages opened over plain HTTP.
const createKey = () => crypto.getRandomValues(new Uint32Array(4)).join('-');

/** Sending the same order again, for example after a timeout, does not create a second one. */
export const useCreateOrder = (onSuccess: (order: OrderTracking) => void) => {
  const last = useRef({ body: '', key: '' });

  return useMutation({
    mutationFn: (order: CreateOrderRequest) => {
      const body = JSON.stringify(order);
      if (body !== last.current.body) last.current = { body, key: createKey() };
      return createOrder(order, last.current.key);
    },
    onSuccess,
  });
};
