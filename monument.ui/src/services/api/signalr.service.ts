// src/services/api/signalr.service.ts
import * as signalR from "@microsoft/signalr";

// ============================================================================
// НАЛАШТУВАННЯ URL
// ============================================================================
// Пояснення: Замість жорсткого хардкоду "localhost", ми намагаємося взяти URL з 
// конфігурації Vite (з файлу .env). Якщо його там немає, використовуємо локальний бекенд.
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://localhost:5001";
const HUB_URL = `${BASE_URL}/hubs/datasync`;

class DataSyncService {
  private connection: signalR.HubConnection | null = null;
  
  // 🔥 Прапорець для запобігання Race Condition (коли кілька компонентів 
  // одночасно намагаються запустити з'єднання при завантаженні сторінки)
  private isStarting = false;

  // ============================================================================
  // 1. ІНІЦІАЛІЗАЦІЯ ТА ПІДКЛЮЧЕННЯ
  // ============================================================================
  public async startConnection() {
    // Якщо ми вже підключені або прямо зараз підключаємось — ігноруємо виклик
    if (this.connection?.state === 'Connected' || this.isStarting) {
      return;
    }

    this.isStarting = true;

    // Створюємо з'єднання з хабом ASP.NET
    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, {
        // Пояснення: Оскільки WebSockets не завжди автоматично передають заголовки 
        // Authorization, ми явно дістаємо JWT токен з localStorage і передаємо його.
        accessTokenFactory: () => localStorage.getItem('auth_token') || ""
      })
      // Автоматичне відновлення з'єднання, якщо блимнув інтернет
      .withAutomaticReconnect([0, 2000, 10000, 30000]) 
      .build();

    this.registerServerEvents();

    try {
      await this.connection.start();
      console.log("📡 SignalR: З'єднання встановлено");
    } catch (err) {
      console.error("📡 SignalR: Помилка підключення:", err);
    } finally {
      this.isStarting = false; // Знімаємо блокування після завершення спроби
    }
  }

  // ============================================================================
  // 2. ПРОСЛУХОВУВАННЯ ПОДІЙ ВІД БЕКЕНДУ
  // ============================================================================
  // Пояснення: Тут ми перекладаємо "мову сервера" (SignalR події) на 
  // "мову браузера" (глобальні події Window), щоб React-компоненти могли на них реагувати.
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

  // ============================================================================
  // 3. ДОПОМІЖНІ МЕТОДИ ДЛЯ ФРОНТЕНДУ
  // ============================================================================

  // Цей метод потрібен для сумісності з кастомними хуками (наприклад, useRealTimeSettings)
  public onSettingsUpdated(callback: (settings: any) => void) {
    this.connection?.on("SettingsChanged", callback);
  }

  public offSettingsUpdated() {
    this.connection?.off("SettingsChanged");
  }

  // Генерація глобальної браузерної події. 
  // Наші хуки (наприклад, useEffect) слухають ці події і оновлюють UI.
  private notify(eventName: string) {
    window.dispatchEvent(new Event(eventName));
  }
  
  // Метод для коректного закриття з'єднання (наприклад, при виході з акаунту)
  public async stopConnection() {
    if (this.connection?.state === 'Connected') {
      await this.connection.stop();
      console.log("📡 SignalR: З'єднання закрито");
    }
  }
}

// Експортуємо єдиний екземпляр сервісу (Singleton), 
// щоб весь додаток використовував одне і те ж підключення.
export const signalRService = new DataSyncService();