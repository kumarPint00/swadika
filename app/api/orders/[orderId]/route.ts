import { getAdminDb } from "@/lib/firebase/admin";
import { ApiException, apiError, noStoreJson } from "@/lib/server/api";
import { requireSession } from "@/lib/server/auth";
import type { Order } from "@/lib/types/commerce";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const token = await requireSession();
    const { orderId } = await params;
    const snapshot = await getAdminDb().collection("orders").doc(orderId).get();
    const order = snapshot.data() as Order | undefined;
    if (!order || order.userId !== token.uid) {
      throw new ApiException(404, "ORDER_NOT_FOUND", "Order not found.");
    }
    return noStoreJson({ order });
  } catch (error) {
    return apiError(error);
  }
}
