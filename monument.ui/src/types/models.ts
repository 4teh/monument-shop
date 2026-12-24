export interface Page<T> {
  items: T[];
  page: number;
  totalItems: number;
  totalPages: number;
}

export interface PageQuery {
  page?: number;
  pageSize?: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  isVisible: boolean;
  /** The fallback category for products whose own category was deleted. */
  isSystem: boolean;
  productCount: number;
}

export type CategoryInput = Omit<Category, 'id' | 'isSystem' | 'productCount'>;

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

export type ProductSort = 'newest' | 'priceAsc' | 'priceDesc' | 'name';

export interface ProductQuery extends PageQuery {
  categoryId?: string;
  materialId?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sort?: ProductSort;
  /** Skips products of hidden categories. */
  visibleOnly?: boolean;
}

export type DeliveryType = 'pickup' | 'delivery' | 'deliveryWithInstallation';
export type PaymentMethod = 'cash' | 'bankTransfer' | 'online';
export type PaymentStatus = 'pending' | 'paid' | 'failed';
export type FakePaymentScenario = 'approve' | 'decline' | 'approveSlowly';
export type OrderStatus = 'pending' | 'inProgress' | 'completed' | 'cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

/** Names and prices are set by the server. */
export interface CreateOrderRequest {
  items: { productId: string; quantity: number }[];
  /** What the customer saw: the server refuses the order when prices have changed since. */
  expectedTotal: number;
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
  /** Only when the order is paid online. */
  paymentStatus?: PaymentStatus;
}

export interface Payment {
  id: string;
  orderNumber: string;
  amount: number;
  status: PaymentStatus;
}

/** An attempt as the staff sees it. */
export interface PaymentAttempt {
  id: string;
  amount: number;
  status: PaymentStatus;
  transactionId?: string;
  createdAt: string;
  completedAt?: string;
}

export type ProductionStage = 'sketchApproved' | 'stoneReady' | 'engraved' | 'ready' | 'installed';

/** A stage already passed and the day it was reached. */
export interface StageMark {
  stage: ProductionStage;
  at: string;
}

export interface MessageFile {
  id: string;
  fileName: string;
}

export interface OrderMessage {
  id: string;
  author: 'customer' | 'staff';
  text: string;
  files: MessageFile[];
  /** The workshop sent a sketch and waits for the customer to approve it. */
  asksApproval: boolean;
  approvedAt?: string;
  createdAt: string;
}

/** What the form of a conversation sends. */
export interface MessageDraft {
  text: string;
  files: File[];
  asksApproval: boolean;
}

/** An order as its customer sees it in the account. */
export interface CustomerOrder extends OrderTracking {
  id: string;
  customerComment?: string;
  deliveryType?: DeliveryType;
  deliveryAddress?: string;
  paymentMethod?: PaymentMethod;
  /** The expected date, only while the order is open. */
  completionDate?: string;
  /** Empty for a cancelled order. */
  stages: StageMark[];
  messages: OrderMessage[];
  /** The workshop answered, and the answer has not been on the customer's screen yet. */
  hasUnreadReply: boolean;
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
  payments: PaymentAttempt[];
  messages: OrderMessage[];
  hasUnreadMessage: boolean;
  stages: StageMark[];
  /** The date the order has to be ready by. */
  completionDate?: string;
  notes?: string;
}

export interface OrderQuery extends PageQuery {
  status?: OrderStatus;
  onlyUnread?: boolean;
  search?: string;
}

export type OrderUpdate = Pick<Order, 'status' | 'completionDate' | 'notes'> & {
  /** The last stage reached, none while the work has not started. */
  stage?: ProductionStage;
};

export interface OrderStatistics {
  totalOrders: number;
  pendingOrders: number;
  inProgressOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalRevenue: number;
  /** Without cancelled orders. */
  paidOnline: number;
  /** Orders with a new message of the customer. */
  unreadOrders: number;
  /** The last 30 days, the oldest first, without cancelled orders. */
  lastDays: DailyOrders[];
}

export interface DailyOrders {
  date: string;
  count: number;
  total: number;
}

export interface OrderStep {
  title: string;
  description: string;
}

export interface QuestionAnswer {
  question: string;
  answer: string;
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
  orderSteps: OrderStep[];
  questions: QuestionAnswer[];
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

export type UserRole = 'admin' | 'manager';

export interface User {
  id: string;
  username: string;
  role: UserRole;
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
}

export interface UserInput {
  username: string;
  password: string;
  role: UserRole;
}
