import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireSession } from "@/lib/server/auth";

const addressSchema = z.object({
  label: z.string().min(1).max(30),
  recipientName: z.string().min(2).max(80),
  phone: z.string().regex(/^\+91[6-9]\d{9}$/),
  line1: z.string().min(5).max(150),
  line2: z.string().max(150).optional(),
  landmark: z.string().max(100).optional(),
  city: z.string().min(2).max(60),
  state: z.string().min(2).max(60),
  pincode: z.string().regex(/^\d{6}$/),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  isDefault: z.boolean().default(false),
});

export async function GET() {
  try {
    const token = await requireSession();
    const result = await getAdminDb()
      .collection("addresses")
      .where("userId", "==", token.uid)
      .get();
    return noStoreJson({
      addresses: result.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
    });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const token = await requireSession();
    const input = addressSchema.parse(await request.json());
    const db = getAdminDb();
    if (input.isDefault) {
      const existing = await db.collection("addresses").where("userId", "==", token.uid).get();
      const batch = db.batch();
      existing.docs.forEach((doc) => batch.update(doc.ref, { isDefault: false }));
      await batch.commit();
    }
    const ref = await db.collection("addresses").add({
      ...input,
      userId: token.uid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return noStoreJson({ id: ref.id }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}

