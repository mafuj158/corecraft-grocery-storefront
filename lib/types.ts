export type PaymentMethod = "cod" | "bkash";

export type OrderStatus =
  | "Confirmed"
  | "Packing"
  | "Out for Delivery"
  | "Delivered";

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  priceUsd: number;
  priceBdt: number;
  stock: number;
  thumbnail: string;
  images: string[];
  rating: number;
  brand?: string;
}

export interface CartItem {
  productId: number;
  title: string;
  priceBdt: number;
  thumbnail: string;
  stock: number;
  quantity: number;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken?: string;
  user: AuthUser;
}

export type CouponType = "percent" | "flat" | "freeship";

export interface CouponDefinition {
  code: string;
  type: CouponType;
  value: number;
  minSubtotalBdt: number;
  label: string;
  description: string;
  active: boolean;
}

export interface CouponValidationResponse {
  valid: boolean;
  code: string;
  discount: number;
  freeDelivery: boolean;
  reason: string | null;
}

export interface DeliverySlot {
  id: string;
  date: string;
  dateLabel: "Today" | "Tomorrow";
  windowLabel: string;
  startHour: number;
  endHour: number;
  startIso: string;
  endIso: string;
  capacity: number;
  booked: number;
  remaining: number;
  isFull: boolean;
}

export interface OrderItem {
  productId: number;
  title: string;
  thumbnail: string;
  quantity: number;
  unitPriceBdt: number;
  lineTotalBdt: number;
}

export interface OrderRecord {
  id: string;
  idempotencyKey: string;
  userId: number;
  customerName: string;
  phone: string;
  area: string;
  address: string;
  slotId: string;
  slotLabel: string;
  paymentMethod: PaymentMethod;
  couponCode: string | null;
  subtotalBdt: number;
  discountBdt: number;
  deliveryFeeBdt: number;
  totalBdt: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
}

export interface DbState {
  orders: OrderRecord[];
  slotBookings: Record<string, number>;
  idempotencyIndex: Record<string, string>;
}
