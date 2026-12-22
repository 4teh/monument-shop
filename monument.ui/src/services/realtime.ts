import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { API_BASE_URL } from '@/config';
import { invalidate, queryClient, type Resource } from './queries';

const EVENTS: Record<string, Resource> = {
  ProductsChanged: 'products',
  CategoriesChanged: 'categories',
  MaterialsChanged: 'materials',
  OrdersChanged: 'orders',
  MessagesChanged: 'messages',
  SettingsChanged: 'settings',
};

/** Refetches data when the server reports a change. Returns a function that disconnects. */
export const connectRealtime = () => {
  const connection = new HubConnectionBuilder()
    .withUrl(`${API_BASE_URL}/hubs/datasync`)
    .withAutomaticReconnect()
    .configureLogging(LogLevel.None)
    .build();

  Object.entries(EVENTS).forEach(([event, resource]) => connection.on(event, () => invalidate(resource)));

  // Events sent while the connection was down are lost.
  connection.onreconnected(() => queryClient.invalidateQueries());

  // The site works without live updates, so a failed connection is not an error for the user.
  const started = connection.start().catch(() => undefined);
  return () => { started.then(() => connection.stop()); };
};
