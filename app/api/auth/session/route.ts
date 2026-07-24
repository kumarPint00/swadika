import { NextRequest } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { apiError, noStoreJson } from "@/lib/server/api";
import { SESSION_COOKIE, SESSION_MAX_AGE_MS } from "@/lib/server/auth";

export async function POST(request: NextRequest) {
  try {
    const { idToken } = await request.json();
    if (typeof idToken !== "string" || !idToken) {
      return noStoreJson(
        { error: { code: "TOKEN_REQUIRED", message: "A Firebase ID token is required." } },
        { status: 400 },
      );
    }

    const auth = getAdminAuth();
    const decoded = await auth.verifyIdToken(idToken);
    const session = await auth.createSessionCookie(idToken, { expiresIn: SESSION_MAX_AGE_MS });
    const now = new Date().toISOString();
    const userRef = getAdminDb().collection("users").doc(decoded.uid);
    const existing = await userRef.get();

    await userRef.set(
      {
        id: decoded.uid,
        phone: decoded.phone_number ?? "",
        name: decoded.name ?? existing.data()?.name ?? "",
        email: decoded.email ?? existing.data()?.email ?? "",
        role: existing.data()?.role ?? "customer",
        rewardsBalance: existing.data()?.rewardsBalance ?? 0,
        marketingConsent: existing.data()?.marketingConsent ?? false,
        createdAt: existing.data()?.createdAt ?? now,
        updatedAt: now,
      },
      { merge: true },
    );

    const response = noStoreJson({ ok: true });
    response.cookies.set(SESSION_COOKIE, session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: Math.floor(SESSION_MAX_AGE_MS / 1000),
    });
    return response;
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE() {
  const response = noStoreJson({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}

