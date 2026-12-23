import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { API_BASE_URL } from '@/config';
import { invalidate, queryClient, type Resource } from './queries';
import { getToken } from './session';

// Categories hold the number of their products, and hiding one changes the catalog.
const EVENTS: Record<string, Resource[]> = {
  ProductsChanged: ['products', 'categories'],
  CategoriesChanged: ['categories', 'products'],
  MaterialsChanged: ['materials'],
  OrdersChanged: ['orders'],
  MessagesChanged: ['messages'],
  SettingsChanged: ['settings'],
};

const MAX_DELAY = 60_000;
const retryDelay = (attempt: number) => Math.min(1000 * 2 ** attempt, MAX_DELAY);

/** Refetches data when the server reports a change. Returns a function that disconnects. */
export const connectRealtime = () => {
  const connection = new HubConnectionBuilder()
    .withUrl(`${API_BASE_URL}/hubs/datasync`, { accessTokenFactory: () => getToken() ?? '' })
    .withAutomaticReconnect({ nextRetryDelayInMilliseconds: ({ previousRetryCount }) => retryDelay(previousRetryCount) })
    .configureLogging(LogLevel.None)
    .build();

  Object.entries(EVENTS).forEach(([event, resources]) => connection.on(event, () => invalidate(...resources)));

  // Events sent while the connection was down are lost.
  const refetchAll = () => queryClient.invalidateQueries();
  connection.onreconnected(refetchAll);

  let isStopped = false;
  let timer: ReturnType<typeof setTimeout>;

  // Automatic reconnect does not cover the first connection. The site works without it, so the user sees no error.
  const start = async (attempt = 0) => {
    try {
      await connection.start();
      if (attempt > 0) refetchAll();
    } catch {
      if (!isStopped) timer = setTimeout(() => start(attempt + 1), retryDelay(attempt));
    }
  };
  start();

  return () => {
    isStopped = true;
    clearTimeout(timer);
    connection.stop();
  };
};
