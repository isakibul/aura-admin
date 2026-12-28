export type Role = "USER" | "DEMO_ADMIN" | "ADMIN" | "SUPERADMIN";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: Role | string;
};

export type ProductStatus = "DRAFT" | "PUBLISHED" | "UNLISTED";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  productCount?: number;
  createdAt?: string;
};

export type Product = {
  id: string;
  sku: string;
  slug?: string | null;
  name: string;
  brand?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  images?: string[];
  price: number | string;
  compareAtPrice?: number | string | null;
  categoryId?: string | null;
  category?: Category | null;
  status: ProductStatus;
  inventoryId?: string | null;
  stock?: number;
  averageRating?: number;
  reviewCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type CouponType = "PERCENTAGE" | "FIXED";

export type CouponRecord = {
  id: string;
  code: string;
  description?: string | null;
  discountType: CouponType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number | null;
  usageLimit?: number | null;
  usedCount: number;
  active: boolean;
  expiresAt?: string | null;
  createdAt: string;
};

export type OrderAnalytics = {
  totalRevenue: number;
  totalOrders: number;
  activeOrders: number;
  averageOrderValue: number;
  lowStockCount: number;
  statusBreakdown: Record<string, number>;
  revenueSeries: { date: string; revenue: number; orders: number }[];
  topProducts: {
    productId: string;
    productName: string;
    sku: string;
    unitsSold: number;
    revenue: number;
  }[];
};

export type AuditLogRecord = {
  id: string;
  actorId: string;
  actorEmail: string;
  action: string;
  entity: string;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type OrderItem = {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  price: number | string;
  quantity: number;
  total: number | string;
};

export type Order = {
  id: string;
  cartSessionId?: string | null;
  userId: string;
  userName: string;
  userEmail: string;
  shippingName?: string | null;
  shippingPhone?: string | null;
  shippingAddress?: string | null;
  paymentMethod?: string;
  subtotal: number | string;
  discount?: number | string;
  shippingFee?: number | string;
  tax: number | string;
  grandTotal: number | string;
  couponCode?: string | null;
  trackingNumber?: string | null;
  carrier?: string | null;
  cancelledAt?: string | null;
  cancelReason?: string | null;
  status: OrderStatus;
  createdAt: string;
  orderItems: OrderItem[];
};

export type UserProfile = {
  id: string;
  authUserId: string;
  name: string;
  email: string;
  address?: string | null;
  phone?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type AccountStatus = "PENDING" | "ACTIVE" | "INACTIVE" | "SUSPENDED";

export type AdminUserRecord = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: AccountStatus;
  verified: boolean;
  createdAt: string;
  updatedAt?: string;
};

export type EmailRecord = {
  id: string;
  recipient: string;
  subject: string;
  body: string;
  source?: string | null;
  sentAt?: string;
  createdAt?: string;
};
