export type Money = number;

export type ApiError = {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
};

export type CartCustomization = {
  optionId: string;
  value: string;
  label: string;
  pricePaise: Money;
};

export type CartItem = {
  lineId: string;
  menuItemId: string;
  name: string;
  image?: string;
  quantity: number;
  unitPricePaise: Money;
  variantId?: string;
  variantName?: string;
  customizations: CartCustomization[];
  specialInstructions?: string;
};

export type CartTotals = {
  subtotalPaise: Money;
  discountPaise: Money;
  deliveryFeePaise: Money;
  taxPaise: Money;
  totalPaise: Money;
};

export type Cart = {
  id: string;
  userId?: string;
  items: CartItem[];
  promoCode?: string;
  totals: CartTotals;
  currency: "INR";
  updatedAt: string;
};

export type OrderStatus =
  | "payment_pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "dispatching"
  | "dispatched"
  | "delivered"
  | "cancelled"
  | "failed";

export type PaymentStatus =
  | "created"
  | "authorized"
  | "captured"
  | "failed"
  | "refunded"
  | "partially_refunded";

export type DeliveryStatus =
  | "not_requested"
  | "quoting"
  | "booked"
  | "rider_assigned"
  | "picked_up"
  | "delivered"
  | "cancelled"
  | "failed";

export type OrderTimelineEntry = {
  status: OrderStatus;
  at: string;
  message: string;
  actor: "customer" | "admin" | "system" | "provider";
};

export type DeliveryAddress = {
  id?: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  latitude?: number;
  longitude?: number;
};

export type DeliverySlot = {
  id: string;
  date: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  reserved: number;
  active: boolean;
};

export type Order = {
  id: string;
  orderNumber: string;
  userId: string;
  items: CartItem[];
  totals: CartTotals;
  currency: "INR";
  address: DeliveryAddress;
  slot: { type: "asap" } | { type: "scheduled"; slotId: string };
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  deliveryBookingId?: string;
  timeline: OrderTimelineEntry[];
  createdAt: string;
  updatedAt: string;
  cancellationReason?: string;
};

export type Promotion = {
  id: string;
  code: string;
  type: "percentage" | "fixed" | "free_delivery";
  value: number;
  minOrderPaise: Money;
  maxDiscountPaise?: Money;
  startsAt: string;
  endsAt: string;
  active: boolean;
  perUserLimit?: number;
  globalLimit?: number;
  firstOrderOnly?: boolean;
  usageCount: number;
};

export type Subscription = {
  id: string;
  userId: string;
  planId: string;
  status: "pending" | "active" | "paused" | "cancelled" | "expired";
  mealsRemaining: number;
  deliveryDays: number[];
  deliverySlotId: string;
  nextBillingAt: string;
  createdAt: string;
  updatedAt: string;
};

export type UserProfile = {
  id: string;
  phone: string;
  name?: string;
  email?: string;
  role: "customer" | "admin" | "kitchen";
  rewardsBalance: number;
  marketingConsent: boolean;
  createdAt: string;
  updatedAt: string;
};

