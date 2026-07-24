import "server-only";

import crypto from "node:crypto";
import { getAdminDb } from "@/lib/firebase/admin";
import { ApiException } from "@/lib/server/api";
import type { Order } from "@/lib/types/commerce";

function porterConfig() {
  const apiUrl = process.env.PORTER_API_URL;
  const apiKey = process.env.PORTER_API_KEY;
  if (!apiUrl || !apiKey) {
    throw new ApiException(503, "PORTER_NOT_CONFIGURED", "Porter delivery is not configured.");
  }
  return { apiUrl: apiUrl.replace(/\/$/, ""), apiKey };
}

async function porterRequest<T>(path: string, init: RequestInit): Promise<T> {
  const config = porterConfig();
  const response = await fetch(`${config.apiUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-API-KEY": config.apiKey,
      ...init.headers,
    },
    cache: "no-store",
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiException(502, "PORTER_ERROR", "Porter could not complete the delivery request.", {
      providerStatus: response.status,
      providerMessage: payload?.message,
    });
  }
  return payload as T;
}

function orderDeliveryPayload(order: Order) {
  return {
    request_id: order.id,
    pickup_details: {
      address: process.env.KITCHEN_ADDRESS,
      contact_name: process.env.KITCHEN_NAME || "Swadika Delights",
      contact_phone: process.env.KITCHEN_PHONE,
      latitude: Number(process.env.KITCHEN_LAT),
      longitude: Number(process.env.KITCHEN_LNG),
    },
    drop_details: {
      address: [
        order.address.line1,
        order.address.line2,
        order.address.landmark,
        order.address.city,
        order.address.pincode,
      ]
        .filter(Boolean)
        .join(", "),
      contact_name: order.address.recipientName,
      contact_phone: order.address.phone,
      latitude: order.address.latitude,
      longitude: order.address.longitude,
    },
    notes: `Swadika order ${order.orderNumber}`,
  };
}

export async function quotePorter(order: Order) {
  return porterRequest<{ quote_id: string; fare: number; estimated_pickup_minutes?: number }>(
    "/v1/quotes",
    { method: "POST", body: JSON.stringify(orderDeliveryPayload(order)) },
  );
}

export async function bookPorter(order: Order) {
  const db = getAdminDb();
  const existing = await db
    .collection("deliveryBookings")
    .where("orderId", "==", order.id)
    .where("provider", "==", "porter")
    .limit(1)
    .get();
  if (!existing.empty && existing.docs[0].data().status !== "failed") {
    return existing.docs[0].data();
  }
  const quote = await quotePorter(order);
  const booking = await porterRequest<{
    booking_id: string;
    status: string;
    tracking_url?: string;
  }>("/v1/bookings", {
    method: "POST",
    body: JSON.stringify({ ...orderDeliveryPayload(order), quote_id: quote.quote_id }),
  });
  const now = new Date().toISOString();
  const record = {
    id: booking.booking_id,
    orderId: order.id,
    provider: "porter",
    quoteId: quote.quote_id,
    farePaise: Math.round(quote.fare * 100),
    status: booking.status || "booked",
    trackingUrl: booking.tracking_url,
    rawStatusHistory: [{ status: booking.status, at: now, payload: booking }],
    createdAt: now,
    updatedAt: now,
  };
  await db.collection("deliveryBookings").doc(booking.booking_id).set(record);
  await db.collection("orders").doc(order.id).update({
    deliveryBookingId: booking.booking_id,
    deliveryStatus: "booked",
    status: "dispatching",
    updatedAt: now,
  });
  return record;
}

export async function cancelPorter(bookingId: string) {
  const bookingRef = getAdminDb().collection("deliveryBookings").doc(bookingId);
  const snapshot = await bookingRef.get();
  if (!snapshot.exists) throw new ApiException(404, "BOOKING_NOT_FOUND", "Delivery booking not found.");
  await porterRequest(`/v1/bookings/${encodeURIComponent(bookingId)}/cancel`, {
    method: "POST",
  });
  await bookingRef.update({ status: "cancelled", updatedAt: new Date().toISOString() });
}

export function verifyPorterWebhook(rawBody: string, signature: string) {
  const secret = process.env.PORTER_WEBHOOK_SECRET;
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return (
    signature.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  );
}

