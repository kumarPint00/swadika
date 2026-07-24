"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Alert, Button, Card, CardContent, Stack, Switch, TextField, Typography } from "@mui/material";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

type Area = {
  pincode: string;
  active: boolean;
  deliveryFeePaise: number;
  minimumOrderPaise: number;
  estimatedMinutes: number;
};

export default function CapacityPage() {
  const [areas, setAreas] = useState<Area[]>([]);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const response = await fetch("/api/admin/service-areas");
    const payload = await response.json();
    if (response.ok) setAreas(payload.serviceAreas);
    else setError(payload.error?.message);
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function addArea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/service-areas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pincode: data.get("pincode"),
        active: true,
        deliveryFeePaise: Number(data.get("fee")) * 100,
        minimumOrderPaise: Number(data.get("minimum")) * 100,
        estimatedMinutes: Number(data.get("minutes")),
      }),
    });
    if (!response.ok) setError((await response.json()).error?.message);
    else {
      event.currentTarget.reset();
      await load();
    }
  }

  async function addSlot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: data.get("date"),
        startsAt: data.get("startsAt"),
        endsAt: data.get("endsAt"),
        capacity: Number(data.get("capacity")),
        active: true,
      }),
    });
    if (!response.ok) setError((await response.json()).error?.message);
    else event.currentTarget.reset();
  }

  return (
    <>
      <AdminPageHeader title="Capacity and service areas" description="Control where and when customers can place paid orders." />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Stack spacing={3}>
        <Card><CardContent>
          <Typography variant="h5" fontWeight={800} mb={2}>Add delivery pincode</Typography>
          <Stack component="form" direction={{ xs: "column", md: "row" }} gap={2} onSubmit={addArea}>
            <TextField name="pincode" label="Pincode" required inputProps={{ pattern: "\\d{6}" }} />
            <TextField name="fee" label="Delivery fee ₹" type="number" required />
            <TextField name="minimum" label="Minimum ₹" type="number" required />
            <TextField name="minutes" label="ETA minutes" type="number" required />
            <Button type="submit" variant="contained">Save area</Button>
          </Stack>
        </CardContent></Card>
        <Stack spacing={1}>
          {areas.map((area) => (
            <Card key={area.pincode}><CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <div>
                  <Typography fontWeight={900}>{area.pincode}</Typography>
                  <Typography color="text.secondary">
                    ₹{area.deliveryFeePaise / 100} delivery · ₹{area.minimumOrderPaise / 100} minimum · {area.estimatedMinutes} min
                  </Typography>
                </div>
                <Switch checked={area.active} readOnly />
              </Stack>
            </CardContent></Card>
          ))}
        </Stack>
        <Card><CardContent>
          <Typography variant="h5" fontWeight={800} mb={2}>Create delivery slot</Typography>
          <Stack component="form" direction={{ xs: "column", md: "row" }} gap={2} onSubmit={addSlot}>
            <TextField name="date" type="date" required />
            <TextField name="startsAt" type="time" required />
            <TextField name="endsAt" type="time" required />
            <TextField name="capacity" label="Order capacity" type="number" required />
            <Button type="submit" variant="contained">Create slot</Button>
          </Stack>
        </CardContent></Card>
      </Stack>
    </>
  );
}

