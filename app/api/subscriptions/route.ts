import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { ApiException, apiError, noStoreJson } from "@/lib/server/api";
import { requireSession } from "@/lib/server/auth";

const plans = {
  weekly: { pricePaise: 149900, meals: 7 },
  lunch: { pricePaise: 249900, meals: 22 },
  full: { pricePaise: 499900, meals: 60 },
} as const;

const createSchema = z.object({
  action: z.literal("create"),
  planId: z.enum(["weekly", "lunch", "full"]),
  deliverySlotId: z.string().min(1),
  deliveryDays: z.array(z.number().int().min(0).max(6)).min(1),
});

const updateSchema = z.object({
  action: z.enum(["pause", "resume", "cancel", "skip"]),
  subscriptionId: z.string(),
});

export async function GET() {
  try {
    const token = await requireSession();
    const result = await getAdminDb()
      .collection("subscriptions")
      .where("userId", "==", token.uid)
      .orderBy("createdAt", "desc")
      .get();
    return noStoreJson({ subscriptions: result.docs.map((doc) => doc.data()) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const token = await requireSession();
    const body = await request.json();
    const db = getAdminDb();
    const now = new Date().toISOString();
    if (body.action === "create") {
      const input = createSchema.parse(body);
      const plan = plans[input.planId];
      const ref = db.collection("subscriptions").doc();
      await ref.set({
        id: ref.id,
        userId: token.uid,
        planId: input.planId,
        status: "pending",
        mealsRemaining: plan.meals,
        pricePaise: plan.pricePaise,
        deliveryDays: input.deliveryDays,
        deliverySlotId: input.deliverySlotId,
        nextBillingAt: new Date(Date.now() + 7 * 86400000).toISOString(),
        createdAt: now,
        updatedAt: now,
      });
      return noStoreJson({ subscriptionId: ref.id, paymentRequired: true }, { status: 201 });
    }
    const input = updateSchema.parse(body);
    const ref = db.collection("subscriptions").doc(input.subscriptionId);
    const snapshot = await ref.get();
    if (!snapshot.exists || snapshot.data()?.userId !== token.uid) {
      throw new ApiException(404, "SUBSCRIPTION_NOT_FOUND", "Subscription not found.");
    }
    const status =
      input.action === "pause" ? "paused" : input.action === "resume" ? "active" : input.action === "cancel" ? "cancelled" : snapshot.data()?.status;
    await ref.update({
      status,
      ...(input.action === "skip" ? { skippedAt: now } : {}),
      updatedAt: now,
    });
    return noStoreJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

