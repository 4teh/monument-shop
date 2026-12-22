// src/types/models.ts

export interface Category {
  id: string; // Guid
  name: string;
  icon: string;
  isVisible: boolean; // Видимість у каталозі
  isSystem?: boolean; // Системну не можна видалити (для "Не обрано")
}

export interface Material {
  id: string; // Guid
  name: string;
  description: string;
  imageUrl: string;
  iconUrl: string;
}

export interface Product {
  id: string; // Guid
  name: string;
  categoryId: string; // Зв'язок 1:Багато
  materialIds: string[]; // Зв'язок Багато:Багато
  price: number;
  description: string;
  fullDescription: string;
  images: string[];
  color?: string;
  specifications?: string[];
}

export type DeliveryType = 'pickup' | 'delivery' | 'deliveryWithInstallation';
export type PaymentMethod = 'cash' | 'bankTransfer';

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

// Те, що надсилає клієнт. Назви, ціни й суму визначає сервер.
export interface CreateOrderRequest {
  items: { productId: string; quantity: number }[];
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  deliveryType?: DeliveryType;
  deliveryAddress?: string;
  paymentMethod?: PaymentMethod;
  comment?: string;
}

export interface OrderTracking {
  number: string;
  date: string;
  status: Order['status'];
  totalPrice: number;
  items: OrderItem[];
}

export interface Order {
  id: string;
  number?: string;
  items?: OrderItem[];
  customerEmail?: string;
  deliveryType?: DeliveryType;
  deliveryAddress?: string;
  paymentMethod?: PaymentMethod;
  customerComment?: string;
  productId: string;
  productName: string;
  customerName: string;
  customerPhone: string;
  quantity: number;
  totalPrice: number; // Нове поле замість price
  date: string;
  status: 'pending' | 'inProgress' | 'completed' | 'cancelled';
  completionDate?: string | null;
  notes?: string;
}

export interface OrderStatistics {
  totalOrders: number;
  pendingOrders: number;
  inProgressOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
}

export interface SiteSettings {
  phone: string;
  email: string;
  address: string;
  workingHoursWeekdays: string;
  workingHoursWeekend: string;
  // Про нас
  aboutHistory: string;
  aboutValues: { icon: string; title: string; description: string }[];
  aboutStats: { value: string; label: string }[];
  // Доставка
  deliveryMethods: { icon: string; title: string; description: string; features: string }[];
  deliveryRates: { region: string; price: string; time: string }[];
  deliveryNote: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  createdAt: string; // ISO 8601 string
  isRead: boolean;
  repliedAt?: string | null;
  notes?: string;
}

export interface MessageStatistics {
  totalMessages: number;
  unreadMessages: number;
  readMessages: number;
  repliedMessages: number;
  unrepliedMessages: number;
}