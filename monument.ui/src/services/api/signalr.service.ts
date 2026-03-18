// src/services/api/signalr.service.ts
import * as signalR from "@microsoft/signalr";

class DataSyncService {
  private connection: signalR.HubConnection | null = null;

  // 🔥 Повертаємо назву startConnection, яку очікує ваш код
  public async startConnection() {
    if (this.connection?.state === 'Connected') return;

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl("https://localhost:5001/hubs/datasync", {
        // Додаємо токен, якщо він є в localStorage
        accessTokenFactory: () => localStorage.getItem('auth_token') || ""
      })
      .withAutomaticReconnect()
      .build();

    // Підписки на події сервера
    this.connection.on("ProductChanged", (_id, _action) => this.notify("productsUpdated"));
    this.connection.on("OrderChanged", (_id, _action) => this.notify("ordersUpdated"));
    this.connection.on("CategoryChanged", (_id, _action) => this.notify("categoriesUpdated"));
    this.connection.on("MaterialChanged", (_id, _action) => this.notify("materialsUpdated"));
    this.connection.on("SettingsChanged", () => this.notify("settingsUpdated"));

    try {
      await this.connection.start();
      console.log("📡 SignalR Connected");
    } catch (err) {
      console.error("SignalR Connection Error: ", err);
    }
  }

  // Методи для сумісності з useRealTimeSettings
  public onSettingsUpdated(callback: (settings: any) => void) {
    this.connection?.on("SettingsChanged", callback);
  }

  public offSettingsUpdated() {
    this.connection?.off("SettingsChanged");
  }

  private notify(eventName: string) {
    window.dispatchEvent(new Event(eventName));
  }
}

export const signalRService = new DataSyncService();