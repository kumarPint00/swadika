import crypto from "node:crypto";
import { getAdminDb } from "@/lib/firebase/admin";
import { ApiException, apiError, noStoreJson } from "@/lib/server/api";
import { confirmPaidOrder, failPendingOrder } from "@/lib/server/orders";

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-razorpay-signature") ?? "";
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) throw new ApiException(503, "WEBHOOK_NOT_CONFIGURED", "Webhook is not configured.");
    const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
    if (signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
      throw new ApiException(401, "INVALID_WEBHOOK_SIGNATURE", "Invalid webhook signature.");
    }
    const event = JSON.parse(body);
    const eventId = request.headers.get("x-razorpay-event-id") || crypto.createHash("sha256").update(body).digest("hex");
    const eventRef = getAdminDb().collection("webhookEvents").doc(`razorpay_${eventId}`);
    if ((await eventRef.get()).exists) return noStoreJson({ ok: true, duplicate: true });

    const payment = event.payload?.payment?.entity;
    const razorpayOrderId = payment?.order_id;
    const paymentRecord = razorpayOrderId
      ? await getAdminDb().collection("payments").doc(razorpayOrderId).get()
      : undefined;
    const orderId = paymentRecord?.data()?.orderId;

    if (event.event === "payment.captured" && orderId) {
      await confirmPaidOrder({
        orderId,
        razorpayOrderId,
        razorpayPaymentId: payment.id,
      });
    }
    if (event.event === "payment.failed" && orderId) {
      await failPendingOrder(orderId, "Payment failed. Reserved items were released.");
    }
    await eventRef.set({
      provider: "razorpay",
      eventId,
      type: event.event,
      payload: event,
      processedAt: new Date().toISOString(),
    });
    return noStoreJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

