import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireSession } from "@/lib/server/auth";

export async function GET() {
  try {
    const token = await requireSession();
    const result = await getAdminDb()
      .collection("orders")
      .where("userId", "==", token.uid)
      .orderBy("createdAt", "desc")
      .limit(50)
      .get();
    return noStoreJson({ orders: result.docs.map((doc) => doc.data()) });
  } catch (error) {
    return apiError(error);
  }
}
