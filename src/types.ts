export type ProductCategory = "femme" | "homme" | "unisexe";
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
export type AdminRole = "admin" | "employee" | "customer";
export type DeliveryMethod = "domicile" | "bureau";

export interface ProductRecord {
  id: string;
  name: string;
  brand: string;
  price: number;
  size: string;
  category: ProductCategory;
  notesTop: string[];
  notesHeart: string[];
  notesBase: string[];
  description: string;
  badge?: string;
  stock: number;
  active: boolean;
  imageUrl: string;
  imageUrls: string[];
  createdAt?: string;
}

export interface CartItem {
  productId: string;
  name: string;
  brand: string;
  price: number;
  size: string;
  image: string;
  quantity: number;
}

export interface ShippingAddress {
  firstName: string;
  lastName: string;
  wilaya: string;
  commune: string;
  address: string;
  deliveryMethod: DeliveryMethod;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  status: OrderStatus;
  shippingAddress: ShippingAddress;
  paymentMethod: "cash_on_delivery";
  createdAt: string;
}

export interface AdminUserRecord {
  userId: string;
  email: string;
  role: AdminRole;
  createdAt: string;
}

export interface ContactMessageRecord {
  id: string;
  name: string;
  phone: string;
  message: string;
  status: "new" | "read" | "archived";
  createdAt: string;
}
