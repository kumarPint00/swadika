import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/auth";

export async function GET() {
  try {
    await requireAdmin();
    const result = await getAdminDb()
      .collection("users")
      .where("role", "==", "customer")
      .orderBy("createdAt", "desc")
      .limit(100)
      .get();
    return noStoreJson({ customers: result.docs.map((doc) => doc.data()) });
  } catch (error) {
    return apiError(error);
  }
}

