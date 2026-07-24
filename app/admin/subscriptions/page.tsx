"use client";

import { useEffect, useState } from "react";
import { Alert, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { Subscription } from "@/lib/types/commerce";

export default function AdminSubscriptionsPage() {
  const [items, setItems] = useState<Subscription[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/admin/subscriptions")
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error?.message);
        setItems(payload.subscriptions);
      })
      .catch((reason) => setError(reason.message));
  }, []);
  return (
    <>
      <AdminPageHeader title="Subscriptions" description="Meal balances, schedules and renewal state." />
      {error && <Alert severity="error">{error}</Alert>}
      <Stack spacing={1.5}>
        {items.map((item) => (
          <Card key={item.id}><CardContent>
            <Stack direction="row" justifyContent="space-between">
              <div>
                <Typography fontWeight={900}>{item.planId}</Typography>
                <Typography color="text.secondary">{item.mealsRemaining} meals remaining · next billing {new Date(item.nextBillingAt).toLocaleDateString("en-IN")}</Typography>
              </div>
              <Chip label={item.status} color={item.status === "active" ? "success" : "default"} />
            </Stack>
          </CardContent></Card>
        ))}
        {!items.length && !error && <Alert severity="info">No subscriptions yet.</Alert>}
      </Stack>
    </>
  );
}

