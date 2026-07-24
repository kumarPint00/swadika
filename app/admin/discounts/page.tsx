"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Alert, Button, Card, CardContent, MenuItem, Stack, TextField, Typography } from "@mui/material";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { Promotion } from "@/lib/types/commerce";

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const response = await fetch("/api/admin/promotions");
    const payload = await response.json();
    if (response.ok) setPromotions(payload.promotions);
    else setError(payload.error?.message);
  }, []);
  useEffect(() => { void load(); }, [load]);
  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const type = String(data.get("type"));
    const response = await fetch("/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: data.get("code"),
        type,
        value: type === "percentage" ? Number(data.get("value")) : Number(data.get("value")) * 100,
        minOrderPaise: Number(data.get("minimum")) * 100,
        maxDiscountPaise: data.get("maximum") ? Number(data.get("maximum")) * 100 : undefined,
        startsAt: new Date(String(data.get("startsAt"))).toISOString(),
        endsAt: new Date(String(data.get("endsAt"))).toISOString(),
        active: true,
      }),
    });
    if (!response.ok) setError((await response.json()).error?.message);
    else {
      event.currentTarget.reset();
      await load();
    }
  }
  return (
    <>
      <AdminPageHeader title="Promotions" description="Server-validated offers with dates and minimum order controls." />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Card sx={{ mb: 3 }}><CardContent>
        <Stack component="form" direction={{ xs: "column", lg: "row" }} gap={2} onSubmit={create}>
          <TextField name="code" label="Code" required />
          <TextField name="type" label="Type" select defaultValue="percentage">
            <MenuItem value="percentage">Percentage</MenuItem>
            <MenuItem value="fixed">Fixed ₹</MenuItem>
            <MenuItem value="free_delivery">Free delivery</MenuItem>
          </TextField>
          <TextField name="value" label="Value" type="number" required />
          <TextField name="minimum" label="Minimum ₹" type="number" required />
          <TextField name="maximum" label="Max discount ₹" type="number" />
          <TextField name="startsAt" type="datetime-local" required />
          <TextField name="endsAt" type="datetime-local" required />
          <Button type="submit" variant="contained">Create</Button>
        </Stack>
      </CardContent></Card>
      <Stack spacing={1.5}>
        {promotions.map((promotion) => (
          <Card key={promotion.id}><CardContent>
            <Stack direction="row" justifyContent="space-between">
              <div>
                <Typography variant="h6" fontWeight={900}>{promotion.code}</Typography>
                <Typography color="text.secondary">
                  {promotion.type.replace("_", " ")} · {promotion.usageCount} uses
                </Typography>
              </div>
              <Typography color={promotion.active ? "success.main" : "text.secondary"}>
                {promotion.active ? "Active" : "Inactive"}
              </Typography>
            </Stack>
          </CardContent></Card>
        ))}
      </Stack>
    </>
  );
}

