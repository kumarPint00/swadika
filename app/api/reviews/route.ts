import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { ApiException, apiError, noStoreJson } from "@/lib/server/api";
import { getCurrentProfile, requireSession } from "@/lib/server/auth";

const schema = z.object({
  menuItemId: z.string(),
  orderId: z.string().optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(3).max(1000),
});

export async function GET(request: Request) {
  try {
    const menuItemId = new URL(request.url).searchParams.get("menuItemId");
    let query = getAdminDb().collection("reviews").orderBy("createdAt", "desc");
    if (menuItemId) query = query.where("menuItemId", "==", menuItemId);
    const result = await query.limit(100).get();
    return noStoreJson({ reviews: result.docs.map((doc) => doc.data()) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const token = await requireSession();
    const profile = await getCurrentProfile();
    const input = schema.parse(await request.json());
    const db = getAdminDb();
    const order = input.orderId
      ? await db.collection("orders").doc(input.orderId).get()
      : (
          await db
            .collection("orders")
            .where("userId", "==", token.uid)
            .where("status", "==", "delivered")
            .orderBy("createdAt", "desc")
            .limit(20)
            .get()
        ).docs.find((candidate) =>
          candidate.data()?.items?.some(
            (item: { menuItemId: string }) => item.menuItemId === input.menuItemId,
          ),
        );
    if (
      !order ||
      !order.exists ||
      order.data()?.userId !== token.uid ||
      order.data()?.status !== "delivered" ||
      !order.data()?.items?.some((item: { menuItemId: string }) => item.menuItemId === input.menuItemId)
    ) {
      throw new ApiException(403, "REVIEW_NOT_VERIFIED", "Only delivered items can be reviewed.");
    }
    const resolvedOrderId = order.id;
    const id = `${resolvedOrderId}_${input.menuItemId}`;
    await getAdminDb().collection("reviews").doc(id).set({
      id,
      menuItemId: input.menuItemId,
      orderId: resolvedOrderId,
      userId: token.uid,
      userName: profile.name || "Verified customer",
      rating: input.rating,
      comment: input.comment,
      verified: true,
      helpful: 0,
      createdAt: new Date().toISOString(),
    });
    return noStoreJson({ ok: true, id });
  } catch (error) {
    return apiError(error);
  }
}
