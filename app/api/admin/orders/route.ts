import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/auth";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const status = new URL(request.url).searchParams.get("status");
    let query = getAdminDb().collection("orders").orderBy("createdAt", "desc");
    if (status) query = query.where("status", "==", status);
    const result = await query.limit(100).get();
    return noStoreJson({ orders: result.docs.map((doc) => doc.data()) });
  } catch (error) {
    return apiError(error);
  }
}

