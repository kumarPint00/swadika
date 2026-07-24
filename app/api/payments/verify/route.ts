import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { ApiException, apiError, noStoreJson } from "@/lib/server/api";
import { requireSession } from "@/lib/server/auth";
import { verifyRazorpaySignature } from "@/lib/server/commerce";
import { confirmPaidOrder } from "@/lib/server/orders";
import type { Order } from "@/lib/types/commerce";

const schema = z.object({
  orderId: z.string(),
  razorpayOrderId: z.string(),
  razorpayPaymentId: z.string(),
  razorpaySignature: z.string(),
});

export async function POST(request: Request) {
  try {
    const token = await requireSession();
    const input = schema.parse(await request.json());
    const orderSnapshot = await getAdminDb().collection("orders").doc(input.orderId).get();
    const order = orderSnapshot.data() as Order | undefined;
    if (!order || order.userId !== token.uid) {
      throw new ApiException(404, "ORDER_NOT_FOUND", "Order not found.");
    }
    if (
      !verifyRazorpaySignature({
        razorpayOrderId: input.razorpayOrderId,
        razorpayPaymentId: input.razorpayPaymentId,
        signature: input.razorpaySignature,
      })
    ) {
      throw new ApiException(400, "INVALID_PAYMENT_SIGNATURE", "Payment verification failed.");
    }
    await confirmPaidOrder({
      orderId: order.id,
      razorpayOrderId: input.razorpayOrderId,
      razorpayPaymentId: input.razorpayPaymentId,
      actorId: token.uid,
    });
    return noStoreJson({ ok: true, orderId: order.id });
  } catch (error) {
    return apiError(error);
  }
}
