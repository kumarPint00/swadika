import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { ApiException, apiError, noStoreJson } from "@/lib/server/api";
import { requireSession } from "@/lib/server/auth";
import { createPendingOrder, createEmptyCart } from "@/lib/server/commerce";
import type { Cart } from "@/lib/types/commerce";

const schema = z.object({
  address: z.object({
    id: z.string().optional(),
    label: z.string(),
    recipientName: z.string().min(2),
    phone: z.string().regex(/^\+91[6-9]\d{9}$/),
    line1: z.string().min(5),
    line2: z.string().optional(),
    landmark: z.string().optional(),
    city: z.string(),
    state: z.string(),
    pincode: z.string().regex(/^\d{6}$/),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
  }),
  slot: z.union([
    z.object({ type: z.literal("asap") }),
    z.object({ type: z.literal("scheduled"), slotId: z.string().min(1) }),
  ]),
  idempotencyKey: z.uuid(),
});

export async function POST(request: Request) {
  try {
    const token = await requireSession();
    const input = schema.parse(await request.json());
    const cartSnapshot = await getAdminDb().collection("carts").doc(token.uid).get();
    const cart = cartSnapshot.exists
      ? (cartSnapshot.data() as Cart)
      : createEmptyCart(token.uid, token.uid);
    const order = await createPendingOrder({
      userId: token.uid,
      cart,
      address: input.address,
      slot: input.slot,
      idempotencyKey: input.idempotencyKey,
    });
    if (!order.razorpayOrderId) {
      throw new ApiException(500, "PAYMENT_ORDER_MISSING", "Payment order was not created.");
    }
    return noStoreJson({
      order,
      razorpay: {
        key: process.env.RAZORPAY_KEY_ID,
        orderId: order.razorpayOrderId,
        amountPaise: order.totals.totalPaise,
        currency: "INR",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}

