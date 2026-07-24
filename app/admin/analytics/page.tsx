"use client";

import { useEffect, useState } from "react";
import { Alert, Box, Button, Card, CardContent, Stack, Typography } from "@mui/material";
import AdminPageHeader from "@/components/admin/AdminPageHeader";

type Analytics = {
  totalOrders: number;
  revenuePaise: number;
  averageOrderPaise: number;
  paymentSuccessRate: number;
  cancellationRate: number;
  topDishes: { name: string; quantity: number }[];
};

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/admin/analytics?days=30")
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error?.message);
        setData(payload.analytics);
      })
      .catch((reason) => setError(reason.message));
  }, []);
  function exportCsv() {
    if (!data) return;
    const rows = [["Dish", "Quantity"], ...data.topDishes.map((dish) => [dish.name, String(dish.quantity)])];
    const blob = new Blob([rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n")], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "swadika-analytics.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  const metrics = data ? [
    ["Orders", data.totalOrders],
    ["Revenue", `₹${(data.revenuePaise / 100).toLocaleString("en-IN")}`],
    ["Average order", `₹${(data.averageOrderPaise / 100).toLocaleString("en-IN")}`],
    ["Payment success", `${Math.round(data.paymentSuccessRate * 100)}%`],
    ["Cancellation", `${Math.round(data.cancellationRate * 100)}%`],
  ] : [];
  return (
    <>
      <AdminPageHeader title="Analytics" description="Last 30 days of paid-order performance." action={<Button onClick={exportCsv}>Export CSV</Button>} />
      {error && <Alert severity="error">{error}</Alert>}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", lg: "repeat(5, 1fr)" }, gap: 2, mb: 3 }}>
        {metrics.map(([label, value]) => <Card key={label}><CardContent><Typography color="text.secondary">{label}</Typography><Typography variant="h5" fontWeight={900}>{value}</Typography></CardContent></Card>)}
      </Box>
      <Card><CardContent>
        <Typography variant="h5" fontWeight={900} mb={2}>Top dishes</Typography>
        <Stack spacing={1}>
          {data?.topDishes.map((dish, index) => (
            <Stack key={dish.name} direction="row" justifyContent="space-between">
              <Typography>{index + 1}. {dish.name}</Typography>
              <Typography fontWeight={800}>{dish.quantity}</Typography>
            </Stack>
          ))}
        </Stack>
      </CardContent></Card>
    </>
  );
}

