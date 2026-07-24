import { apiError, noStoreJson } from "@/lib/server/api";
import { getCurrentProfile } from "@/lib/server/auth";

export async function GET() {
  try {
    return noStoreJson({ user: await getCurrentProfile() });
  } catch (error) {
    return apiError(error);
  }
}

