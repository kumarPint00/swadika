import "server-only";

import { getAdminDb } from "@/lib/firebase/admin";

export async function sendWhatsAppNotification(input: {
  userId: string;
  phone: string;
  type: string;
  message: string;
  orderId?: string;
}) {
  const db = getAdminDb();
  const ref = db.collection("notificationEvents").doc();
  const now = new Date().toISOString();
  await ref.set({ id: ref.id, channel: "whatsapp", status: "queued", ...input, createdAt: now, updatedAt: now });
  const apiUrl = process.env.WHATSAPP_API_URL;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  if (!apiUrl || !token || !phoneNumberId || token === "YOUR_ACCESS_TOKEN") {
    await ref.update({ status: "configuration_required", updatedAt: new Date().toISOString() });
    return false;
  }
  try {
    const response = await fetch(`${apiUrl.replace(/\/$/, "")}/${phoneNumberId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: input.phone.replace("+", ""),
        type: "text",
        text: { body: input.message },
      }),
    });
    const payload = await response.json().catch(() => ({}));
    await ref.update({
      status: response.ok ? "sent" : "failed",
      providerResponse: payload,
      updatedAt: new Date().toISOString(),
    });
    return response.ok;
  } catch (error) {
    await ref.update({
      status: "failed",
      error: error instanceof Error ? error.message : "Unknown notification error",
      updatedAt: new Date().toISOString(),
    });
    return false;
  }
}

