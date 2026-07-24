"use client";

import { useEffect, useState } from "react";
import { Alert, Button, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

type Lead = { id: string; type: string; name: string; phone: string; email?: string; status: string; message?: string; createdAt: string };

export default function LeadsPage() {
  const [items, setItems] = useState<Lead[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/admin/leads")
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error?.message);
        setItems(payload.leads);
      })
      .catch((reason) => setError(reason.message));
  }, []);
  async function updateStatus(leadId: string, status: "contacted" | "quoted" | "won" | "lost") {
    const response = await fetch(`/api/admin/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      setError((await response.json()).error?.message);
      return;
    }
    setItems((current) => current.map((item) => item.id === leadId ? { ...item, status } : item));
  }
  return (
    <>
      <AdminPageHeader title="Customer leads" description="Contact and catering enquiries awaiting follow-up." />
      {error && <Alert severity="error">{error}</Alert>}
      <Stack spacing={1.5}>
        {items.map((item) => (
          <Card key={item.id}><CardContent>
            <Stack direction="row" justifyContent="space-between">
              <div>
                <Typography fontWeight={900}>{item.name}</Typography>
                <Typography color="text.secondary">{item.phone} {item.email ? `· ${item.email}` : ""}</Typography>
                {item.message && <Typography mt={1}>{item.message}</Typography>}
              </div>
              <Stack alignItems="flex-end"><Chip label={item.type} /><Typography variant="caption">{item.status}</Typography></Stack>
            </Stack>
            <Stack direction="row" gap={1} mt={2}>
              <Button size="small" onClick={() => updateStatus(item.id, "contacted")}>Contacted</Button>
              <Button size="small" onClick={() => updateStatus(item.id, "quoted")}>Quoted</Button>
              <Button size="small" color="success" onClick={() => updateStatus(item.id, "won")}>Won</Button>
              <Button size="small" color="error" onClick={() => updateStatus(item.id, "lost")}>Lost</Button>
            </Stack>
          </CardContent></Card>
        ))}
      </Stack>
    </>
  );
}
