import type { CartItem, CartTotals, Promotion } from "@/lib/types/commerce";

export const TAX_RATE = 0.05;

export function calculateTotals(
  items: CartItem[],
  deliveryFeePaise: number,
  promotion?: Promotion,
): CartTotals {
  const subtotalPaise = items.reduce(
    (sum, item) => sum + item.unitPricePaise * item.quantity,
    0,
  );
  let discountPaise = 0;
  if (promotion && subtotalPaise >= promotion.minOrderPaise) {
    if (promotion.type === "fixed") discountPaise = promotion.value;
    if (promotion.type === "percentage") {
      discountPaise = Math.round((subtotalPaise * promotion.value) / 100);
      if (promotion.maxDiscountPaise) {
        discountPaise = Math.min(discountPaise, promotion.maxDiscountPaise);
      }
    }
    if (promotion.type === "free_delivery") discountPaise = deliveryFeePaise;
  }
  discountPaise = Math.min(discountPaise, subtotalPaise + deliveryFeePaise);
  const taxablePaise = Math.max(0, subtotalPaise - discountPaise);
  const taxPaise = Math.round(taxablePaise * TAX_RATE);
  return {
    subtotalPaise,
    discountPaise,
    deliveryFeePaise,
    taxPaise,
    totalPaise: subtotalPaise + deliveryFeePaise + taxPaise - discountPaise,
  };
}

