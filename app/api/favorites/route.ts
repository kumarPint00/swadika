import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireSession } from "@/lib/server/auth";

const schema = z.object({ menuItemId: z.string(), favorite: z.boolean() });

export async function GET() {
  try {
    const token = await requireSession();
    const result = await getAdminDb().collection("favorites").where("userId", "==", token.uid).get();
    return noStoreJson({ favorites: result.docs.map((doc) => doc.data().menuItemId) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const token = await requireSession();
    const input = schema.parse(await request.json());
    const ref = getAdminDb().collection("favorites").doc(`${token.uid}_${input.menuItemId}`);
    if (input.favorite) {
      await ref.set({ userId: token.uid, menuItemId: input.menuItemId, createdAt: new Date().toISOString() });
    } else {
      await ref.delete();
    }
    return noStoreJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

