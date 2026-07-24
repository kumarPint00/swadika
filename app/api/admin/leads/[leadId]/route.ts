import { z } from "zod";
import { getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/auth";

const schema = z.object({
  status: z.enum(["new", "contacted", "quoted", "won", "lost"]),
  note: z.string().trim().max(1000).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ leadId: string }> },
) {
  try {
    const admin = await requireAdmin();
    const input = schema.parse(await request.json());
    const { leadId } = await params;
    await getAdminDb().collection("leads").doc(leadId).update({
      status: input.status,
      ...(input.note
        ? { latestNote: input.note, latestNoteBy: admin.id, latestNoteAt: new Date().toISOString() }
        : {}),
      updatedAt: new Date().toISOString(),
    });
    return noStoreJson({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}

