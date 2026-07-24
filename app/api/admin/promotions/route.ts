import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/auth";

const schema = z.object({
  code: z.string().trim().min(2).max(30).transform((value) => value.toUpperCase()),
  type: z.enum(["percentage", "fixed", "free_delivery"]),
  value: z.number().int().min(0),
  minOrderPaise: z.number().int().min(0),
  maxDiscountPaise: z.number().int().min(0).optional(),
  startsAt: z.string(),
  endsAt: z.string(),
  active: z.boolean(),
  perUserLimit: z.number().int().min(1).optional(),
  globalLimit: z.number().int().min(1).optional(),
  firstOrderOnly: z.boolean().optional(),
});

export async function GET() {
  try {
    await requireAdmin();
    const result = await getAdminDb().collection("promotions").orderBy("code").get();
    return noStoreJson({ promotions: result.docs.map((doc) => doc.data()) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const input = schema.parse(await request.json());
    await getAdminDb().collection("promotions").doc(input.code).set({
      id: input.code,
      ...input,
      usageCount: 0,
      updatedAt: new Date().toISOString(),
    });
    return noStoreJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

