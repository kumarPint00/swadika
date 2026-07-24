import { z } from "zod";
import { apiError, noStoreJson } from "@/lib/server/api";
import { requireAdmin } from "@/lib/server/auth";
import { refundOrder } from "@/lib/server/refunds";

const schema = z.object({
  amountPaise: z.number().int().positive().optional(),
  reason: z.string().trim().min(3).max(300),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> },
) {
  try {
    const admin = await requireAdmin();
    const { orderId } = await params;
    const input = schema.parse(await request.json());
    return noStoreJson({
      refund: await refundOrder({ orderId, actorId: admin.id, ...input }),
    });
  } catch (error) {
    return apiError(error);
  }
}

