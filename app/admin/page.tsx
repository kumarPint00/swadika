"use client";

import { useEffect, useState } from "react";
import { Alert, Box, Card, CardContent, CircularProgress, Typography } from "@mui/material";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

type Summary = {
  todayOrders: number;
  todayRevenuePaise: number;
  activeOrders: number;
  customers: number;
  unavailableItems: number;
  newLeads: number;
};

export default function AdminOverview() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/admin/summary", { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error?.message);
        setSummary(payload.summary);
      })
      .catch((reason) => setError(reason.message));
  }, []);
  const cards = summary
    ? [
        ["Orders today", summary.todayOrders],
        ["Revenue today", `₹${(summary.todayRevenuePaise / 100).toLocaleString("en-IN")}`],
        ["Active orders", summary.activeOrders],
        ["Customers", summary.customers],
        ["Sold-out items", summary.unavailableItems],
        ["New leads", summary.newLeads],
      ]
    : [];
  return (
    <>
      <AdminPageHeader title="Operations overview" description="The live health of today’s kitchen and storefront." />
      {error && <Alert severity="error">{error}</Alert>}
      {!summary && !error ? <CircularProgress /> : (
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", lg: "repeat(3, 1fr)" }, gap: 2 }}>
          {cards.map(([label, value]) => (
            <Card key={label}>
              <CardContent>
                <Typography color="text.secondary">{label}</Typography>
                <Typography variant="h3" fontWeight={900} mt={1}>{value}</Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </>
  );
}

