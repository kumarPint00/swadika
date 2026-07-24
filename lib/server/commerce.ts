import "server-only";

import crypto from "node:crypto";
import Razorpay from "razorpay";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { menuData } from "@/lib/menuData";
import { ApiException } from "@/lib/server/api";
import type {
  Cart,
  CartItem,
  CartTotals,
  DeliveryAddress,
  Order,
  Promotion,
} from "@/lib/types/commerce";
import { calculateTotals } from "@/lib/domain/pricing";

type MenuRecord = {
  id: string;
  name: string;
  image?: string;
  pricePaise: number;
  isAvailable: boolean;
  inventory?: number;
  variants?: { id: string; name: string; priceModifierPaise: number }[];
  customizations?: {
    id: string;
    options: { value: string; label: string; pricePaise: number }[];
  }[];
};

export function createEmptyCart(id: string, userId?: string): Cart {
  return {
    id,
    userId,
    items: [],
    totals: emptyTotals(),
    currency: "INR",
    updatedAt: new Date().toISOString(),
  };
}

function emptyTotals(): CartTotals {
  return {
    subtotalPaise: 0,
    discountPaise: 0,
    deliveryFeePaise: 0,
    taxPaise: 0,
    totalPaise: 0,
  };
}

async function getMenuRecord(id: string): Promise<MenuRecord> {
  const snapshot = await getAdminDb().collection("menuItems").doc(id).get();
  if (snapshot.exists) return snapshot.data() as MenuRecord;
  const item = menuData.find((dish) => dish.id === id);
  if (!item) throw new ApiException(404, "MENU_ITEM_NOT_FOUND", "This menu item no longer exists.");
  return {
    id: item.id,
    name: item.name,
    image: item.image,
    pricePaise: Math.round(item.price * 100),
    isAvailable: true,
  };
}

export async function buildCartItem(input: {
  menuItemId: string;
  quantity: number;
  variantId?: string;
  customizations?: { optionId: string; value: string }[];
  specialInstructions?: string;
}): Promise<CartItem> {
  const item = await getMenuRecord(input.menuItemId);
  if (!item.isAvailable || item.inventory === 0) {
    throw new ApiException(409, "ITEM_UNAVAILABLE", `${item.name} is currently sold out.`);
  }
  const variant = input.variantId
    ? item.variants?.find((candidate) => candidate.id === input.variantId)
    : undefined;
  if (input.variantId && !variant) {
    throw new ApiException(400, "INVALID_VARIANT", "The selected size or variant is unavailable.");
  }

  const customizations = (input.customizations ?? []).map((selected) => {
    const option = item.customizations?.find((candidate) => candidate.id === selected.optionId);
    const value = option?.options.find((candidate) => candidate.value === selected.value);
    if (!option || !value) {
      throw new ApiException(400, "INVALID_CUSTOMIZATION", "A selected customization is unavailable.");
    }
    return {
      optionId: option.id,
      value: value.value,
      label: value.label,
      pricePaise: value.pricePaise,
    };
  });

  return {
    lineId: crypto.randomUUID(),
    menuItemId: item.id,
    name: item.name,
    image: item.image,
    quantity: input.quantity,
    unitPricePaise:
      item.pricePaise +
      (variant?.priceModifierPaise ?? 0) +
      customizations.reduce((sum, selected) => sum + selected.pricePaise, 0),
    variantId: variant?.id,
    variantName: variant?.name,
    customizations,
    specialInstructions: input.specialInstructions?.trim(),
  };
}

export async function getPromotion(code?: string): Promise<Promotion | undefined> {
  if (!code) return undefined;
  const result = await getAdminDb()
    .collection("promotions")
    .where("code", "==", code.toUpperCase())
    .where("active", "==", true)
    .limit(1)
    .get();
  if (result.empty) throw new ApiException(400, "INVALID_PROMO", "This promo code is not valid.");
  const promotion = result.docs[0].data() as Promotion;
  const now = Date.now();
  if (Date.parse(promotion.startsAt) > now || Date.parse(promotion.endsAt) < now) {
    throw new ApiException(400, "PROMO_EXPIRED", "This promo code is not currently active.");
  }
  return promotion;
}

export async function getServiceArea(pincode: string) {
  const snapshot = await getAdminDb().collection("serviceAreas").doc(pincode).get();
  if (!snapshot.exists || snapshot.data()?.active !== true) {
    throw new ApiException(
      422,
      "PINCODE_UNSUPPORTED",
      "We do not deliver to this pincode yet.",
    );
  }
  return {
    pincode,
    deliveryFeePaise: Number(snapshot.data()?.deliveryFeePaise ?? 4000),
    minimumOrderPaise: Number(snapshot.data()?.minimumOrderPaise ?? 19900),
    estimatedMinutes: Number(snapshot.data()?.estimatedMinutes ?? 45),
  };
}

export async function validateCartForCheckout(cart: Cart, address: DeliveryAddress) {
  if (!cart.items.length) throw new ApiException(400, "EMPTY_CART", "Your cart is empty.");
  const area = await getServiceArea(address.pincode);
  const promotion = await getPromotion(cart.promoCode);
  const refreshedItems = await Promise.all(
    cart.items.map(async (line) => {
      const current = await buildCartItem({
        menuItemId: line.menuItemId,
        quantity: line.quantity,
        variantId: line.variantId,
        customizations: line.customizations.map((item) => ({
          optionId: item.optionId,
          value: item.value,
        })),
        specialInstructions: line.specialInstructions,
      });
      return { ...current, lineId: line.lineId };
    }),
  );
  const totals = calculateTotals(refreshedItems, area.deliveryFeePaise, promotion);
  if (totals.subtotalPaise < area.minimumOrderPaise) {
    throw new ApiException(422, "MINIMUM_ORDER", "Your order is below the minimum amount.", {
      minimumOrderPaise: area.minimumOrderPaise,
    });
  }
  return { items: refreshedItems, totals, area, promotion };
}

export function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret || keyId.includes("xxxx") || keySecret.includes("secret_key")) {
    throw new ApiException(503, "PAYMENT_NOT_CONFIGURED", "Online payments are not configured.");
  }
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export function verifyRazorpaySignature(input: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signature: string;
}) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${input.razorpayOrderId}|${input.razorpayPaymentId}`)
    .digest("hex");
  const received = Buffer.from(input.signature);
  const generated = Buffer.from(expected);
  return received.length === generated.length && crypto.timingSafeEqual(received, generated);
}

export async function createPendingOrder(input: {
  userId: string;
  cart: Cart;
  address: DeliveryAddress;
  slot: { type: "asap" } | { type: "scheduled"; slotId: string };
  idempotencyKey: string;
}) {
  const db = getAdminDb();
  const idempotencyRef = db.collection("idempotencyKeys").doc(input.idempotencyKey);
  const existing = await idempotencyRef.get();
  if (existing.exists) {
    const order = await db.collection("orders").doc(existing.data()?.orderId).get();
    if (order.exists) return order.data() as Order;
  }

  const validated = await validateCartForCheckout(input.cart, input.address);
  const orderRef = db.collection("orders").doc();
  const now = new Date().toISOString();
  const orderNumber = `SWD-${Date.now().toString().slice(-8)}`;
  const slotRef =
    input.slot.type === "scheduled"
      ? db.collection("deliverySlots").doc(input.slot.slotId)
      : undefined;

  await db.runTransaction(async (transaction) => {
    const slot = slotRef ? await transaction.get(slotRef) : undefined;
    const inventoryRefs = validated.items.map((item) =>
      db.collection("inventory").doc(item.menuItemId),
    );
    const inventorySnapshots = await Promise.all(
      inventoryRefs.map((ref) => transaction.get(ref)),
    );
    if (slotRef) {
      if (
        !slot?.exists ||
        slot.data()?.active !== true ||
        Number(slot.data()?.reserved ?? 0) >= Number(slot.data()?.capacity ?? 0)
      ) {
        throw new ApiException(409, "SLOT_FULL", "That delivery slot is no longer available.");
      }
      transaction.update(slotRef, { reserved: FieldValue.increment(1) });
    }

    validated.items.forEach((item, index) => {
      const inventoryRef = inventoryRefs[index];
      const inventory = inventorySnapshots[index];
      if (inventory.exists) {
        const available = Number(inventory.data()?.available ?? 0);
        if (available < item.quantity) {
          throw new ApiException(409, "INSUFFICIENT_STOCK", `${item.name} just sold out.`);
        }
        transaction.update(inventoryRef, {
          available: FieldValue.increment(-item.quantity),
          reserved: FieldValue.increment(item.quantity),
          updatedAt: now,
        });
      }
    });

    const order: Order = {
      id: orderRef.id,
      orderNumber,
      userId: input.userId,
      items: validated.items,
      totals: validated.totals,
      currency: "INR",
      address: input.address,
      slot: input.slot,
      status: "payment_pending",
      paymentStatus: "created",
      deliveryStatus: "not_requested",
      timeline: [
        {
          status: "payment_pending",
          at: now,
          message: "Waiting for secure payment confirmation",
          actor: "system",
        },
      ],
      createdAt: now,
      updatedAt: now,
    };
    transaction.create(orderRef, order);
    transaction.create(idempotencyRef, {
      orderId: orderRef.id,
      userId: input.userId,
      createdAt: now,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    });
  });

  let razorpayOrder;
  try {
    razorpayOrder = await getRazorpay().orders.create({
      amount: validated.totals.totalPaise,
      currency: "INR",
      receipt: orderNumber,
      notes: { swadikaOrderId: orderRef.id, userId: input.userId },
    });
  } catch (error) {
    const { failPendingOrder } = await import("@/lib/server/orders");
    await failPendingOrder(orderRef.id, "Payment could not be initialized. Reserved items were released.");
    throw error;
  }
  await orderRef.update({ razorpayOrderId: razorpayOrder.id, updatedAt: new Date().toISOString() });
  await db.collection("payments").doc(razorpayOrder.id).set({
    id: razorpayOrder.id,
    orderId: orderRef.id,
    userId: input.userId,
    amountPaise: validated.totals.totalPaise,
    status: "created",
    createdAt: now,
    updatedAt: now,
  });
  return (await orderRef.get()).data() as Order;
}
