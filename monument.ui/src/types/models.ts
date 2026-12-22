export interface Category {
  id: string;
  name: string;
  icon: string;
  isVisible: boolean;
  /** The fallback category for products whose own category was deleted. */
  isSystem?: boolean;
}

export type CategoryInput = Omit<Category, 'id' | 'isSystem'>;

export interface Material {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  iconUrl: string;
}

export type MaterialInput = Omit<Material, 'id'>;

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  materialIds: string[];
  price: number;
  description: string;
  fullDescription: string;
  images: string[];
  color?: string;
  specifications?: string[];
}

export type ProductInput = Omit<Product, 'id'>;

export type DeliveryType = 'pickup' | 'delivery' | 'deliveryWithInstallation';
export type PaymentMethod = 'cash' | 'bankTransfer';
export type OrderStatus = 'pending' | 'inProgress' | 'completed' | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

/** Names, prices and the total are set by the server. */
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
  status: OrderStatus;
  totalPrice: number;
  items: OrderItem[];
}

export interface Order extends OrderTracking {
  id: string;
  productName: string;
  quantity: number;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerComment?: string;
  deliveryType?: DeliveryType;
  deliveryAddress?: string;
  paymentMethod?: PaymentMethod;
  /** The date the order has to be ready by. */
  completionDate?: string;
  notes?: string;
}

export type OrderUpdate = Pick<Order, 'status' | 'completionDate' | 'notes'>;

export interface OrderStatistics {
  totalOrders: number;
  pendingOrders: number;
  inProgressOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
}

export interface AboutValue {
  icon: string;
  title: string;
  description: string;
}

export interface AboutStat {
  value: string;
  label: string;
}

export interface DeliveryMethod {
  icon: string;
  title: string;
  description: string;
  /** One feature per line. */
  features: string;
}

export interface DeliveryRate {
  region: string;
  price: string;
  time: string;
}

export interface SiteSettings {
  phone: string;
  email: string;
  address: string;
  workingHoursWeekdays: string;
  workingHoursWeekend: string;
  aboutHistory: string;
  aboutValues: AboutValue[];
  aboutStats: AboutStat[];
  deliveryMethods: DeliveryMethod[];
  deliveryRates: DeliveryRate[];
  deliveryNote: string;
}

export interface MessageInput {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export interface ContactMessage extends MessageInput {
  id: string;
  createdAt: string;
  isRead: boolean;
  repliedAt?: string;
  notes?: string;
}

export interface MessageStatistics {
  totalMessages: number;
  unreadMessages: number;
  repliedMessages: number;
  unrepliedMessages: number;
}
