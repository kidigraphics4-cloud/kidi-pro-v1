export interface PackageContentItem {
  name: string;
  amount: string; // e.g., "5.5 lbs" or "4 steaks"
}

export interface BeefPackage {
  id: string;
  name: string;
  shareLabel?: string;
  description: string;
  regularPrice: number;
  salePrice: number;
  weightLbs: number; // e.g., 250
  pricePerLbLabel?: string; // e.g., "Approx. $5.92/lb"
  taxNote?: string; // e.g., "+ Tax"
  seasonalTag?: string; // e.g., "Christmas Special"
  sizeTier?: "starter" | "family" | "reserve";
  grade: string; // e.g., "Choice Grade"
  agingDays: number; // e.g., 20
  feedType: string; // e.g., "100% Grass Fed & Finished" or "Corn & Grass Finished"
  features: string[];
  contents: PackageContentItem[];
  imageUrl: string;
  isPopular?: boolean;
}

export interface CartItem {
  packageId: string;
  quantity: number;
}

export interface User {
  name: string;
  email: string;
  phone: string;
  address: string;
  joinedDate: string;
  /** Login session id issued by the server (used to close the session on logout). */
  sessionId?: string;
}

export interface Message {
  id: string;
  sender: "user" | "butcher";
  text: string;
  timestamp: Date;
}

export interface Invoice {
  id: string;
  items: {
    packageId: string;
    packageName: string;
    quantity: number;
    price: number;
  }[];
  subtotal: number;
  shipping: number;
  trackingFee?: number;
  total: number;
  paymentMethod: "card" | "btc" | "doge" | "usdt";
  cryptoPaidAmount?: number;
  cryptoSymbol?: string;
  /** Deposit address issued by the server for this order (crypto payments). */
  cryptoAddress?: string;
  status: "paid" | "pending";
  date: string;
  shippingAddress: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };

  // ---------------------------------------------------------------------
  // Server-authoritative order state. These fields are only present once the
  // order has been confirmed by the backend and are refreshed from
  // GET /api/orders/:id. Payment verification and shipping progress are done
  // manually by ranch staff, so this is the only source of truth for status.
  // ---------------------------------------------------------------------
  serverStatus?: OrderStatus;
  serverUpdatedAt?: string;
  carrier?: string | null;
  trackingNumber?: string | null;
  txHash?: string | null;
}

/** Lifecycle of a manual-verification order. */
export type OrderStatus =
  | "awaiting_payment"
  | "under_review"
  | "paid"
  | "packing"
  | "shipped"
  | "delivered"
  | "cancelled";

/** Audit-trail entry for an order (payment received, shipped, etc.). */
export interface OrderEvent {
  event: string;
  detail?: string | null;
  at: string;
}

/** A cart line priced by the server (server prices always win). */
export interface PricedLine {
  packageId: string;
  packageName: string;
  quantity: number;
  unitPrice: number;
}

/** Payment instructions frozen by the server when the order is created. */
export interface OrderCryptoInstructions {
  symbol: string;
  amount: number;
  address: string;
  usdRate: number;
}

/** Full order record as returned by the backend. */
export interface ServerOrder {
  invoiceId: string;
  items: PricedLine[];
  subtotal: number;
  shipping: number;
  trackingFee: number;
  total: number;
  paymentMethod: "card" | "btc" | "doge" | "usdt";
  crypto: OrderCryptoInstructions;
  status: OrderStatus;
  txHash: string | null;
  moonpayTxId?: string | null;
  carrier: string | null;
  trackingNumber: string | null;
  shippingAddress: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  createdAt: string;
  updatedAt: string;
  events?: OrderEvent[];
}

/** Lightweight per-order status used by the customer tracker. */
export interface OrderStatusSummary {
  invoiceId: string;
  status: OrderStatus;
  carrier: string | null;
  trackingNumber: string | null;
  updatedAt: string;
}

/**
 * Which payment routes the server can actually offer, plus the deposit
 * addresses it issues. The browser reads this instead of hardcoding wallets, so
 * the widget and the order record can never disagree.
 */
export interface PaymentConfig {
  cardCheckoutEnabled: boolean;
  moonpayCurrencyCode: string | null;
  methods: {
    card: boolean;
    btc: boolean;
    usdt: boolean;
    doge: boolean;
  };
  addresses: {
    btc: string;
    usdt: string;
    doge: string;
  };
}

/** One recorded sign-in (registration counts as the first session). */
export interface UserSession {
  sessionId: string;
  ip: string | null;
  userAgent: string | null;
  startedAt: string;
  lastSeenAt: string;
  /** NULL when no logout was recorded - not proof the session is still open. */
  endedAt: string | null;
}

/** A customer account as shown to ranch staff. Passwords are never sent. */
export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  joinedDate: string;
  signupIp: string | null;
  lastLoginIp: string | null;
  lastLoginAt: string | null;
  loginCount: number;
  sessions: UserSession[];
}

export interface AdminUserCounts {
  users: number;
  sessions24h: number;
  openSessions: number;
  totalSessions: number;
}
