import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";

const schema = z.object({
  type: z.enum(["contact", "catering"]),
  name: z.string().trim().min(2).max(80),
  email: z.email().optional().or(z.literal("")),
  phone: z.string().trim().min(10).max(15),
  message: z.string().trim().max(2000).optional(),
  eventDate: z.string().optional(),
  guests: z.string().optional(),
  eventType: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    const now = new Date().toISOString();
    const ref = await getAdminDb().collection("leads").add({
      ...input,
      status: "new",
      notes: [],
      createdAt: now,
      updatedAt: now,
    });
    return noStoreJson({ ok: true, id: ref.id }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}

