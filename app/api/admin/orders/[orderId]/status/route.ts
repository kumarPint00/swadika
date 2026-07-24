import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/auth";
import { transitionOrder } from "@/lib/server/orders";
import { bookPorter } from "@/lib/server/porter";
import type { Order } from "@/lib/types/commerce";

const schema = z.object({
  status: z.enum(["confirmed", "preparing", "ready", "dispatching", "dispatched", "delivered", "cancelled"]),
  message: z.string().max(200).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const admin = await requireAdmin();
    const input = schema.parse(await request.json());
    const { orderId } = await params;
    await transitionOrder({
      orderId,
      nextStatus: input.status,
      actorId: admin.id,
      actor: "admin",
      message: input.message,
    });
    if (input.status === "dispatching") {
      const snapshot = await getAdminDb().collection("orders").doc(orderId).get();
      await bookPorter(snapshot.data() as Order);
    }
    return noStoreJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

