import type { OrderStatus } from "@/lib/types/commerce";

export const allowedOrderTransitions: Record<OrderStatus, OrderStatus[]> = {
  payment_pending: ["confirmed", "failed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["dispatching", "cancelled"],
  dispatching: ["dispatched", "ready", "cancelled"],
  dispatched: ["delivered"],
  delivered: [],
  cancelled: [],
  failed: [],
};

export function canTransitionOrder(from: OrderStatus, to: OrderStatus) {
  return allowedOrderTransitions[from].includes(to);
}

