import { noStoreJson } from "@/lib/server/api";

export async function POST() {
  return noStoreJson(
    {
      error: {
        code: "FIREBASE_PHONE_AUTH_REQUIRED",
        message: "OTP challenges are issued directly by Firebase Phone Authentication.",
      },
    },
    { status: 410 },
  );
}
