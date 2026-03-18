// src/services/api/signalr.service.ts
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import type { SiteSettings } from '@/types/models';

class SignalRService {
  private connection: HubConnection | null = null;
  // Заглушка для URL твого майбутнього ASP.NET Core бекенду
  private hubUrl = 'https://localhost:5001/hubs/settings'; 

  public async startConnection() {
    // Якщо з'єднання вже є, не створюємо нове
    if (this.connection?.state === 'Connected') return;

    try {
      this.connection = new HubConnectionBuilder()
        .withUrl(this.hubUrl)
        .configureLogging(LogLevel.Information)
        .withAutomaticReconnect() // 🔥 Магія: сам перепідключиться, якщо пропаде інтернет
        .build();

      await this.connection.start();
      console.log('🔌 SignalR: З\'єднання встановлено!');
    } catch (error) {
      console.error('❌ SignalR: Помилка підключення:', error);
      // Оскільки бекенду ще немає, помилка буде очікуваною.
    }
  }

  // Функція для підписки на оновлення налаштувань
  public onSettingsUpdated(callback: (newSettings: SiteSettings) => void) {
    if (!this.connection) return;

    // 'ReceiveSettingsUpdate' - це назва методу, яку ти потім пропишеш у C# коді
    this.connection.on('ReceiveSettingsUpdate', (settings: SiteSettings) => {
      console.log('📡 SignalR: Отримано нові налаштування з сервера!', settings);
      callback(settings);
    });
  }

  // Відписка, щоб не було витоку пам'яті
  public offSettingsUpdated() {
    if (!this.connection) return;
    this.connection.off('ReceiveSettingsUpdate');
  }
}

// Експортуємо єдиний екземпляр (Singleton)
export const signalRService = new SignalRService();