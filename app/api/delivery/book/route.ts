import { noStoreJson } from "@/lib/server/api";

export async function POST() {
  return noStoreJson(
    {
      error: {
        code: "ADMIN_BOOKING_REQUIRED",
        message: "Delivery is booked from the protected kitchen order workflow.",
      },
    },
    { status: 410 },
  );
}
