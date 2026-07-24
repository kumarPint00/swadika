import "server-only";

import { cookies } from "next/headers";
import type { DecodedIdToken } from "firebase-admin/auth";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { ApiException } from "@/lib/server/api";
import type { UserProfile } from "@/lib/types/commerce";

export const SESSION_COOKIE = "swadika_session";
export const SESSION_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

export async function requireSession(): Promise<DecodedIdToken> {
  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE)?.value;
  if (!session) throw new ApiException(401, "AUTH_REQUIRED", "Please sign in to continue.");
  try {
    return await getAdminAuth().verifySessionCookie(session, true);
  } catch {
    throw new ApiException(401, "INVALID_SESSION", "Your session has expired. Please sign in again.");
  }
}

export async function getCurrentProfile(): Promise<UserProfile> {
  const token = await requireSession();
  const snapshot = await getAdminDb().collection("users").doc(token.uid).get();
  if (!snapshot.exists) {
    throw new ApiException(403, "PROFILE_MISSING", "Your customer profile is unavailable.");
  }
  return snapshot.data() as UserProfile;
}

export async function requireAdmin(): Promise<UserProfile> {
  const profile = await getCurrentProfile();
  if (profile.role !== "admin" && profile.role !== "kitchen") {
    throw new ApiException(403, "ADMIN_REQUIRED", "You do not have access to kitchen operations.");
  }
  return profile;
}

