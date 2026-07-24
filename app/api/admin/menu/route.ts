import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { menuData } from "@/lib/menuData";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/auth";
import { writeAuditLog } from "@/lib/server/audit";

const schema = z.object({
  id: z.string(),
  pricePaise: z.number().int().min(0).optional(),
  isAvailable: z.boolean().optional(),
  inventory: z.number().int().min(0).optional(),
  threshold: z.number().int().min(0).optional(),
  allergens: z.array(z.string()).optional(),
  estimatedPrepMinutes: z.number().int().min(1).max(240).optional(),
});

export async function GET() {
  try {
    await requireAdmin();
    const overrides = await getAdminDb().collection("menuItems").get();
    const map = new Map(overrides.docs.map((doc) => [doc.id, doc.data()]));
    return noStoreJson({
      items: menuData.map((item) => ({
        ...item,
        pricePaise: Math.round(item.price * 100),
        isAvailable: true,
        ...map.get(item.id),
      })),
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    const input = schema.parse(await request.json());
    const { id, inventory, threshold, ...menuUpdate } = input;
    const db = getAdminDb();
    const now = new Date().toISOString();
    await db.collection("menuItems").doc(id).set({ id, ...menuUpdate, updatedAt: now }, { merge: true });
    if (inventory !== undefined || threshold !== undefined) {
      await db.collection("inventory").doc(id).set(
        {
          menuItemId: id,
          ...(inventory !== undefined ? { available: inventory } : {}),
          ...(threshold !== undefined ? { threshold } : {}),
          updatedAt: now,
        },
        { merge: true },
      );
    }
    await writeAuditLog({
      actorId: admin.id,
      action: "menu.updated",
      entityType: "menuItem",
      entityId: id,
      metadata: input,
    });
    return noStoreJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

