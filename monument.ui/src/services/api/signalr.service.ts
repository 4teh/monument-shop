import * as signalR from "@microsoft/signalr";
import { API_CONFIG, APP_CONFIG } from "@/config";

/**
 * Real-time data sync service using SignalR.
 * Maintains persistent WebSocket connection to backend hub and dispatches
 * window events when data changes occur (products, orders, categories, etc.).
 * 
 * Automatically reconnects with exponential backoff policy.
 * To be initialized once in App component useEffect.
 */
class DataSyncService {
  private connection: signalR.HubConnection | null = null;
  private isStarting = false;

  public async startConnection() {
    if (this.connection?.state === 'Connected' || this.isStarting) {
      return;
    }

    this.isStarting = true;

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(API_CONFIG.HUB_URL, {
        accessTokenFactory: () => localStorage.getItem(APP_CONFIG.AUTH_TOKEN_KEY) || ""
      })
      .withAutomaticReconnect(API_CONFIG.RETRY_DELAY)
      .build();

    this.registerServerEvents();

    try {
      await this.connection.start();
    } catch (err) {
      // Connection will retry automatically via withAutomaticReconnect policy
    } finally {
      this.isStarting = false;
    }
  }

  private registerServerEvents() {
    if (!this.connection) return;

    this.connection.on("ProductChanged", () => this.notify("productsUpdated"));
    this.connection.on("OrderChanged", () => this.notify("ordersUpdated"));
    this.connection.on("CategoryChanged", () => this.notify("categoriesUpdated"));
    this.connection.on("MaterialChanged", () => this.notify("materialsUpdated"));
    this.connection.on("SettingsChanged", () => this.notify("settingsUpdated"));
    this.connection.on("NewContactMessage", () => this.notify("messagesUpdated"));
    this.connection.on("MessageStatusChanged", () => this.notify("messagesUpdated"));
  }

  public onSettingsUpdated(callback: (settings: any) => void) {
    this.connection?.on("SettingsChanged", callback);
  }

  public offSettingsUpdated() {
    this.connection?.off("SettingsChanged");
  }

  private notify(eventName: string) {
    window.dispatchEvent(new Event(eventName));
  }
  
  public async stopConnection() {
    if (this.connection?.state === 'Connected') {
      await this.connection.stop();
    }
  }
}

export const signalRService = new DataSyncService();