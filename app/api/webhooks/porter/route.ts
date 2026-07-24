import crypto from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { ApiException, apiError, noStoreJson } from "@/lib/server/api";
import { verifyPorterWebhook } from "@/lib/server/porter";
import { grantDeliveryRewards } from "@/lib/server/orders";

const statusMap: Record<string, string> = {
  accepted: "booked",
  rider_assigned: "rider_assigned",
  picked_up: "picked_up",
  delivered: "delivered",
  cancelled: "cancelled",
};

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-porter-signature") ?? "";
    if (!verifyPorterWebhook(rawBody, signature)) {
      throw new ApiException(401, "INVALID_WEBHOOK_SIGNATURE", "Invalid webhook signature.");
    }
    const event = JSON.parse(rawBody);
    const eventId = event.event_id || crypto.createHash("sha256").update(rawBody).digest("hex");
    const db = getAdminDb();
    const eventRef = db.collection("webhookEvents").doc(`porter_${eventId}`);
    if ((await eventRef.get()).exists) return noStoreJson({ ok: true, duplicate: true });
    const bookingId = event.booking_id;
    const bookingRef = db.collection("deliveryBookings").doc(bookingId);
    const bookingSnapshot = await bookingRef.get();
    if (!bookingSnapshot.exists) {
      throw new ApiException(404, "BOOKING_NOT_FOUND", "Delivery booking not found.");
    }
    const mapped = statusMap[event.status] || "booked";
    const now = new Date().toISOString();
    await bookingRef.update({
      status: mapped,
      rider: event.rider
        ? {
            name: event.rider.name,
            phone: event.rider.phone,
            vehicleNumber: event.rider.vehicle_number,
          }
        : FieldValue.delete(),
      trackingUrl: event.tracking_url || bookingSnapshot.data()?.trackingUrl,
      rawStatusHistory: FieldValue.arrayUnion({ status: event.status, at: now, payload: event }),
      updatedAt: now,
    });
    const orderId = bookingSnapshot.data()?.orderId;
    const orderUpdates: Record<string, unknown> = { deliveryStatus: mapped, updatedAt: now };
    if (mapped === "picked_up") orderUpdates.status = "dispatched";
    if (mapped === "delivered") orderUpdates.status = "delivered";
    await db.collection("orders").doc(orderId).update(orderUpdates);
    if (mapped === "delivered") await grantDeliveryRewards(orderId);
    await eventRef.set({
      provider: "porter",
      eventId,
      type: event.status,
      payload: event,
      processedAt: now,
    });
    return noStoreJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

