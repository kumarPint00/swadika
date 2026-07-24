import { getAdminDb } from "@/lib/firebase/admin";
import { ApiException, apiError, noStoreJson } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/auth";
import { bookPorter } from "@/lib/server/porter";
import type { Order } from "@/lib/types/commerce";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    await requireAdmin();
    const { orderId } = await params;
    const snapshot = await getAdminDb().collection("orders").doc(orderId).get();
    if (!snapshot.exists) throw new ApiException(404, "ORDER_NOT_FOUND", "Order not found.");
    return noStoreJson({ booking: await bookPorter(snapshot.data() as Order) });
  } catch (error) {
    return apiError(error);
  }
}

