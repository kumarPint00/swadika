import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { ApiException } from "@/lib/server/api";
import { getRazorpay } from "@/lib/server/commerce";
import type { Order } from "@/lib/types/commerce";
import { sendWhatsAppNotification } from "@/lib/server/notifications";

export async function refundOrder(input: {
  orderId: string;
  amountPaise?: number;
  reason: string;
  actorId: string;
}) {
  const db = getAdminDb();
  const orderRef = db.collection("orders").doc(input.orderId);
  const snapshot = await orderRef.get();
  if (!snapshot.exists) throw new ApiException(404, "ORDER_NOT_FOUND", "Order not found.");
  const order = snapshot.data() as Order;
  if (!order.razorpayPaymentId || order.paymentStatus !== "captured") {
    throw new ApiException(409, "ORDER_NOT_REFUNDABLE", "This order has no captured payment to refund.");
  }
  const amountPaise = input.amountPaise ?? order.totals.totalPaise;
  if (amountPaise <= 0 || amountPaise > order.totals.totalPaise) {
    throw new ApiException(400, "INVALID_REFUND_AMOUNT", "Refund amount is outside the paid total.");
  }
  const result = await getRazorpay().payments.refund(order.razorpayPaymentId, {
    amount: amountPaise,
    notes: { reason: input.reason, swadikaOrderId: order.id, actorId: input.actorId },
  });
  const now = new Date().toISOString();
  const full = amountPaise === order.totals.totalPaise;
  await db.runTransaction(async (transaction) => {
    transaction.update(orderRef, {
      paymentStatus: full ? "refunded" : "partially_refunded",
      refundId: result.id,
      refundAmountPaise: FieldValue.increment(amountPaise),
      updatedAt: now,
    });
    transaction.set(
      db.collection("refunds").doc(result.id),
      {
        id: result.id,
        orderId: order.id,
        userId: order.userId,
        amountPaise,
        reason: input.reason,
        status: result.status,
        actorId: input.actorId,
        createdAt: now,
        updatedAt: now,
      },
      { merge: true },
    );
  });
  void sendWhatsAppNotification({
    userId: order.userId,
    phone: order.address.phone,
    type: "order.refunded",
    orderId: order.id,
    message: `A refund of ₹${(amountPaise / 100).toFixed(2)} was initiated for ${order.orderNumber}.`,
  });
  return { refundId: result.id, amountPaise, status: result.status };
}

