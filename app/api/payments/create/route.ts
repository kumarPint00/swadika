import { noStoreJson } from "@/lib/server/api";

export async function POST() {
  return noStoreJson(
    {
      error: {
        code: "LEGACY_ENDPOINT_REMOVED",
        message: "Payments are created only through the validated /api/checkout flow.",
      },
    },
    { status: 410 },
  );
}
