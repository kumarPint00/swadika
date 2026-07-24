import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { ApiException } from "@/lib/server/api";
import { writeAuditLog } from "@/lib/server/audit";
import type { Order, OrderStatus, PaymentStatus } from "@/lib/types/commerce";
import { sendWhatsAppNotification } from "@/lib/server/notifications";
import { canTransitionOrder } from "@/lib/domain/orderState";

export async function transitionOrder(input: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actor: "admin" | "system" | "provider";
  message?: string;
}) {
  const db = getAdminDb();
  const ref = db.collection("orders").doc(input.orderId);
  const now = new Date().toISOString();
  let transitionedOrder: Order | undefined;
  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) throw new ApiException(404, "ORDER_NOT_FOUND", "Order not found.");
    const order = snapshot.data() as Order;
    transitionedOrder = order;
    if (!canTransitionOrder(order.status, input.nextStatus)) {
      throw new ApiException(
        409,
        "INVALID_ORDER_TRANSITION",
        `An order cannot move from ${order.status} to ${input.nextStatus}.`,
      );
    }
    transaction.update(ref, {
      status: input.nextStatus,
      updatedAt: now,
      timeline: FieldValue.arrayUnion({
        status: input.nextStatus,
        at: now,
        message: input.message ?? `Order marked ${input.nextStatus.replaceAll("_", " ")}`,
        actor: input.actor,
      }),
    });
  });
  await writeAuditLog({
    actorId: input.actorId,
    action: "order.status_changed",
    entityType: "order",
    entityId: input.orderId,
    metadata: { status: input.nextStatus },
  });
  if (transitionedOrder) {
    void sendWhatsAppNotification({
      userId: transitionedOrder.userId,
      phone: transitionedOrder.address.phone,
      type: `order.${input.nextStatus}`,
      orderId: transitionedOrder.id,
      message: `Swadika order ${transitionedOrder.orderNumber}: ${input.message ?? input.nextStatus.replaceAll("_", " ")}.`,
    });
  }
}

export async function confirmPaidOrder(input: {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  actorId?: string;
}) {
  const db = getAdminDb();
  const orderRef = db.collection("orders").doc(input.orderId);
  const paymentRef = db.collection("payments").doc(input.razorpayOrderId);
  const now = new Date().toISOString();
  let paidOrder: Order | undefined;
  await db.runTransaction(async (transaction) => {
    const [orderSnapshot, paymentSnapshot] = await Promise.all([
      transaction.get(orderRef),
      transaction.get(paymentRef),
    ]);
    if (!orderSnapshot.exists) throw new ApiException(404, "ORDER_NOT_FOUND", "Order not found.");
    const order = orderSnapshot.data() as Order;
    paidOrder = order;
    if (order.razorpayOrderId !== input.razorpayOrderId) {
      throw new ApiException(400, "PAYMENT_ORDER_MISMATCH", "Payment does not match this order.");
    }
    if (order.paymentStatus === "captured" && order.status !== "payment_pending") return;
    const inventoryRefs = order.items.map((item) =>
      db.collection("inventory").doc(item.menuItemId),
    );
    const inventorySnapshots = await Promise.all(
      inventoryRefs.map((inventoryRef) => transaction.get(inventoryRef)),
    );

    transaction.update(orderRef, {
      status: "confirmed",
      paymentStatus: "captured" satisfies PaymentStatus,
      razorpayPaymentId: input.razorpayPaymentId,
      updatedAt: now,
      timeline: FieldValue.arrayUnion({
        status: "confirmed",
        at: now,
        message: "Payment received. The kitchen has your order.",
        actor: "system",
      }),
    });
    transaction.set(
      paymentRef,
      {
        ...(paymentSnapshot.exists ? paymentSnapshot.data() : {}),
        orderId: input.orderId,
        status: "captured",
        razorpayPaymentId: input.razorpayPaymentId,
        updatedAt: now,
      },
      { merge: true },
    );
    transaction.delete(db.collection("carts").doc(order.userId));

    order.items.forEach((item, index) => {
      const inventoryRef = inventoryRefs[index];
      const inventory = inventorySnapshots[index];
      if (inventory.exists) {
        transaction.update(inventoryRef, {
          reserved: FieldValue.increment(-item.quantity),
          updatedAt: now,
        });
      }
    });
  });
  if (paidOrder) {
    void sendWhatsAppNotification({
      userId: paidOrder.userId,
      phone: paidOrder.address.phone,
      type: "order.confirmed",
      orderId: paidOrder.id,
      message: `Payment received for ${paidOrder.orderNumber}. Your meal is confirmed and will enter the kitchen shortly.`,
    });
  }
}

export async function failPendingOrder(orderId: string, reason: string) {
  const db = getAdminDb();
  const ref = db.collection("orders").doc(orderId);
  const now = new Date().toISOString();
  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) return;
    const order = snapshot.data() as Order;
    if (order.status !== "payment_pending") return;
    const inventoryRefs = order.items.map((item) =>
      db.collection("inventory").doc(item.menuItemId),
    );
    const inventorySnapshots = await Promise.all(
      inventoryRefs.map((inventoryRef) => transaction.get(inventoryRef)),
    );
    transaction.update(ref, {
      status: "failed",
      paymentStatus: "failed",
      updatedAt: now,
      timeline: FieldValue.arrayUnion({
        status: "failed",
        at: now,
        message: reason,
        actor: "system",
      }),
    });
    if (order.slot.type === "scheduled") {
      transaction.update(db.collection("deliverySlots").doc(order.slot.slotId), {
        reserved: FieldValue.increment(-1),
      });
    }
    order.items.forEach((item, index) => {
      const inventoryRef = inventoryRefs[index];
      const inventory = inventorySnapshots[index];
      if (inventory.exists) {
        transaction.update(inventoryRef, {
          available: FieldValue.increment(item.quantity),
          reserved: FieldValue.increment(-item.quantity),
          updatedAt: now,
        });
      }
    });
  });
}

export async function grantDeliveryRewards(orderId: string) {
  const db = getAdminDb();
  const orderRef = db.collection("orders").doc(orderId);
  const ledgerRef = db.collection("rewardLedger").doc(`delivery_${orderId}`);
  await db.runTransaction(async (transaction) => {
    const [orderSnapshot, ledgerSnapshot] = await Promise.all([
      transaction.get(orderRef),
      transaction.get(ledgerRef),
    ]);
    if (!orderSnapshot.exists || ledgerSnapshot.exists) return;
    const order = orderSnapshot.data() as Order;
    const points = Math.floor(order.totals.totalPaise / 1000);
    transaction.create(ledgerRef, {
      id: ledgerRef.id,
      userId: order.userId,
      orderId,
      type: "earn",
      points,
      reason: "Delivered order",
      createdAt: new Date().toISOString(),
    });
    transaction.update(db.collection("users").doc(order.userId), {
      rewardsBalance: FieldValue.increment(points),
      updatedAt: new Date().toISOString(),
    });
  });
}
