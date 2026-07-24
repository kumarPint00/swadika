import "server-only";

import { getAdminDb } from "@/lib/firebase/admin";

export async function writeAuditLog(input: {
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}) {
  await getAdminDb().collection("auditLogs").add({
    ...input,
    createdAt: new Date().toISOString(),
  });
}

