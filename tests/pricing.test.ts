import { describe, expect, it } from "vitest";
import { calculateTotals } from "@/lib/domain/pricing";
import type { CartItem, Promotion } from "@/lib/types/commerce";

const item: CartItem = {
  lineId: "line-1",
  menuItemId: "litti",
  name: "Litti",
  quantity: 2,
  unitPricePaise: 10000,
  customizations: [],
};

function promotion(overrides: Partial<Promotion>): Promotion {
  return {
    id: "TEST",
    code: "TEST",
    type: "percentage",
    value: 10,
    minOrderPaise: 0,
    startsAt: "2026-01-01T00:00:00.000Z",
    endsAt: "2027-01-01T00:00:00.000Z",
    active: true,
    usageCount: 0,
    ...overrides,
  };
}

describe("calculateTotals", () => {
  it("calculates subtotal, delivery and GST in paise", () => {
    expect(calculateTotals([item], 4000)).toEqual({
      subtotalPaise: 20000,
      discountPaise: 0,
      deliveryFeePaise: 4000,
      taxPaise: 1000,
      totalPaise: 25000,
    });
  });

  it("caps percentage discounts", () => {
    expect(
      calculateTotals([item], 4000, promotion({ value: 50, maxDiscountPaise: 5000 })),
    ).toEqual({
      subtotalPaise: 20000,
      discountPaise: 5000,
      deliveryFeePaise: 4000,
      taxPaise: 750,
      totalPaise: 19750,
    });
  });

  it("does not apply a promotion below its minimum order", () => {
    expect(
      calculateTotals([item], 4000, promotion({ minOrderPaise: 30000 })),
    ).toMatchObject({ discountPaise: 0 });
  });
});

