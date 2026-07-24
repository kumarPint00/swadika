"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { getFirebaseClientAuth, isFirebaseClientConfigured } from "@/lib/firebase/client";
import type { UserProfile } from "@/lib/types/commerce";

type AuthContextType = {
  user: UserProfile | null;
  isAuthenticated: boolean;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  establishSession: (idToken: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async () => {
    const response = await fetch("/api/auth/me", { cache: "no-store" });
    if (response.ok) {
      const payload = await response.json();
      setUser(payload.user);
    } else {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let unsubscribe = () => {};
    void refreshProfile().finally(() => setLoading(false));
    if (isFirebaseClientConfigured()) {
      unsubscribe = onAuthStateChanged(getFirebaseClientAuth(), async (firebaseUser) => {
        if (firebaseUser && !user) await refreshProfile();
      });
    }
    return unsubscribe;
  }, [refreshProfile, user]);

  const establishSession = useCallback(
    async (idToken: string) => {
      const response = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      if (!response.ok) throw new Error("Unable to establish a secure session.");
      await refreshProfile();
    },
    [refreshProfile],
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    if (isFirebaseClientConfigured()) await signOut(getFirebaseClientAuth());
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (data: Partial<UserProfile>) => {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Unable to update profile.");
      await refreshProfile();
    },
    [refreshProfile],
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      loading,
      refreshProfile,
      establishSession,
      logout,
      updateProfile,
    }),
    [user, loading, refreshProfile, establishSession, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
