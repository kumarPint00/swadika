import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/auth";

const schema = z.object({
  pincode: z.string().regex(/^\d{6}$/),
  active: z.boolean(),
  deliveryFeePaise: z.number().int().min(0),
  minimumOrderPaise: z.number().int().min(0),
  estimatedMinutes: z.number().int().min(10).max(240),
});

export async function GET() {
  try {
    await requireAdmin();
    const result = await getAdminDb().collection("serviceAreas").orderBy("pincode").get();
    return noStoreJson({ serviceAreas: result.docs.map((doc) => doc.data()) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const input = schema.parse(await request.json());
    await getAdminDb().collection("serviceAreas").doc(input.pincode).set({
      ...input,
      updatedAt: new Date().toISOString(),
    });
    return noStoreJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

