import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireSession } from "@/lib/server/auth";

const schema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.email().optional(),
  marketingConsent: z.boolean().optional(),
});

export async function PATCH(request: Request) {
  try {
    const token = await requireSession();
    const data = schema.parse(await request.json());
    await getAdminDb().collection("users").doc(token.uid).update({
      ...data,
      updatedAt: new Date().toISOString(),
    });
    return noStoreJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

