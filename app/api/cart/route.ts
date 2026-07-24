import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireSession } from "@/lib/server/auth";
import {
  buildCartItem,
  createEmptyCart,
  getPromotion,
} from "@/lib/server/commerce";
import { calculateTotals } from "@/lib/domain/pricing";
import type { Cart } from "@/lib/types/commerce";

const actionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("add"),
    menuItemId: z.string().min(1),
    quantity: z.number().int().min(1).max(20).default(1),
    variantId: z.string().optional(),
    customizations: z
      .array(z.object({ optionId: z.string(), value: z.string() }))
      .default([]),
    specialInstructions: z.string().max(300).optional(),
  }),
  z.object({ action: z.literal("update"), lineId: z.string(), quantity: z.number().int().min(0).max(20) }),
  z.object({ action: z.literal("remove"), lineId: z.string() }),
  z.object({ action: z.literal("clear") }),
  z.object({ action: z.literal("applyPromo"), promoCode: z.string().trim().min(2).max(30) }),
]);

async function readCart(uid: string) {
  const snapshot = await getAdminDb().collection("carts").doc(uid).get();
  return snapshot.exists ? (snapshot.data() as Cart) : createEmptyCart(uid, uid);
}

export async function GET() {
  try {
    const token = await requireSession();
    return noStoreJson({ cart: await readCart(token.uid) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const token = await requireSession();
    const input = actionSchema.parse(await request.json());
    const cart = await readCart(token.uid);

    if (input.action === "add") cart.items.push(await buildCartItem(input));
    if (input.action === "update") {
      cart.items = cart.items
        .map((item) => (item.lineId === input.lineId ? { ...item, quantity: input.quantity } : item))
        .filter((item) => item.quantity > 0);
    }
    if (input.action === "remove") {
      cart.items = cart.items.filter((item) => item.lineId !== input.lineId);
    }
    if (input.action === "clear") {
      cart.items = [];
      cart.promoCode = undefined;
    }
    if (input.action === "applyPromo") {
      const promotion = await getPromotion(input.promoCode);
      cart.promoCode = promotion?.code;
    }

    const promotion = await getPromotion(cart.promoCode);
    cart.totals = calculateTotals(cart.items, 0, promotion);
    cart.updatedAt = new Date().toISOString();
    await getAdminDb().collection("carts").doc(token.uid).set(cart);
    return noStoreJson({ cart });
  } catch (error) {
    return apiError(error);
  }
}
