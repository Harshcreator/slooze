export type Country = "India" | "America";

export type Role = "admin" | "manager" | "member";

export type Permission =
  | "restaurants:read"
  | "orders:read"
  | "cart:write"
  | "orders:checkout"
  | "orders:cancel"
  | "payment:update";

export type Currency = "INR" | "USD";

export type PaymentType = "Visa" | "Mastercard" | "UPI";

export interface User {
  id: string;
  name: string;
  role: Role;
  designation: string;
  country?: Country;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  currency: Currency;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  country: Country;
  menu: MenuItem[];
}

export interface PaymentMethod {
  label: string;
  type: PaymentType;
  holderName: string;
  last4: string;
}

export interface CartItem {
  restaurantId: string;
  restaurantName: string;
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  currency: Currency;
  country: Country;
}

export interface Order {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  country: Country;
  currency: Currency;
  status: "placed" | "cancelled";
  createdAt: string;
  cancelledAt?: string;
  items: CartItem[];
  total: number;
  paymentMethod: PaymentMethod;
}

export interface AppState {
  carts: Record<string, CartItem[]>;
  paymentMethods: Record<string, PaymentMethod>;
  orders: Order[];
}

export interface SessionSnapshot {
  actor: User;
  permissions: Permission[];
  countryScope: Country[] | "ALL";
  cart: CartItem[];
  paymentMethod: PaymentMethod;
}
