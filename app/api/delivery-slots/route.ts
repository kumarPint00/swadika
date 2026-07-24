import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";

export async function GET(request: Request) {
  try {
    const date = new URL(request.url).searchParams.get("date");
    let query = getAdminDb().collection("deliverySlots").where("active", "==", true);
    if (date) query = query.where("date", "==", date);
    const result = await query.limit(50).get();
    const slots = result.docs
      .map((doc) => ({ id: doc.id, ...doc.data() } as { id: string; reserved: number; capacity: number }))
      .filter((slot) => Number(slot.reserved) < Number(slot.capacity));
    return noStoreJson({ slots });
  } catch (error) {
    return apiError(error);
  }
}
