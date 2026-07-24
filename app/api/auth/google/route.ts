import { noStoreJson } from "@/lib/server/api";

export async function POST() {
  return noStoreJson(
    { error: { code: "PHONE_AUTH_ONLY", message: "Swadika currently supports phone OTP sign-in only." } },
    { status: 410 },
  );
}
