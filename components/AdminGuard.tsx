"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, CircularProgress } from "@mui/material";
import { useAuth } from "@/context/AuthContext";

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const allowed = user?.role === "admin" || user?.role === "kitchen";

  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/admin");
  }, [loading, user, router]);

  if (loading) return <Box py={12} textAlign="center"><CircularProgress /></Box>;
  if (!user) return null;
  if (!allowed) return <Alert severity="error">This account does not have kitchen access.</Alert>;
  return children;
}

