"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Card,
  CardContent,
  Chip,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

type MenuItem = {
  id: string;
  name: string;
  category: string;
  pricePaise: number;
  isAvailable: boolean;
  inventory?: number;
};

export default function AdminMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    const response = await fetch("/api/admin/menu", { cache: "no-store" });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message);
    else setItems(payload.items);
  }, []);
  useEffect(() => { void load(); }, [load]);

  async function update(id: string, patch: Record<string, unknown>) {
    const response = await fetch("/api/admin/menu", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (!response.ok) {
      const payload = await response.json();
      setError(payload.error?.message);
    }
    await load();
  }

  return (
    <>
      <AdminPageHeader title="Menu and inventory" description="Control customer-visible prices, availability and stock." />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Stack spacing={1.5}>
        {items.map((item) => (
          <Card key={item.id}>
            <CardContent>
              <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ sm: "center" }} gap={2}>
                <div style={{ flex: 1 }}>
                  <Typography fontWeight={800}>{item.name}</Typography>
                  <Chip size="small" label={item.category} />
                </div>
                <TextField
                  size="small"
                  label="Price ₹"
                  type="number"
                  defaultValue={item.pricePaise / 100}
                  onBlur={(event) => update(item.id, { pricePaise: Math.round(Number(event.target.value) * 100) })}
                  sx={{ width: 130 }}
                />
                <TextField
                  size="small"
                  label="Stock"
                  type="number"
                  defaultValue={item.inventory ?? ""}
                  onBlur={(event) => event.target.value && update(item.id, { inventory: Number(event.target.value) })}
                  sx={{ width: 110 }}
                />
                <Stack direction="row" alignItems="center">
                  <Typography variant="body2">Available</Typography>
                  <Switch checked={item.isAvailable} onChange={(_, checked) => update(item.id, { isAvailable: checked })} />
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </>
  );
}

