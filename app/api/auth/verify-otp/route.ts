import { noStoreJson } from "@/lib/server/api";

export async function POST() {
  return noStoreJson(
    {
      error: {
        code: "FIREBASE_PHONE_AUTH_REQUIRED",
        message: "Verify the OTP with Firebase and exchange the ID token at /api/auth/session.",
      },
    },
    { status: 410 },
  );
}
