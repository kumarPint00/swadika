import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/auth";

const schema = z.object({
  date: z.string(),
  startsAt: z.string(),
  endsAt: z.string(),
  capacity: z.number().int().min(1).max(500),
  active: z.boolean().default(true),
});

export async function GET() {
  try {
    await requireAdmin();
    const result = await getAdminDb().collection("deliverySlots").orderBy("date").limit(100).get();
    return noStoreJson({ slots: result.docs.map((doc) => ({ id: doc.id, ...doc.data() })) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const input = schema.parse(await request.json());
    const id = `${input.date}_${input.startsAt.replace(":", "")}`;
    await getAdminDb().collection("deliverySlots").doc(id).set({
      id,
      ...input,
      reserved: 0,
      updatedAt: new Date().toISOString(),
    });
    return noStoreJson({ ok: true, id });
  } catch (error) {
    return apiError(error);
  }
}

