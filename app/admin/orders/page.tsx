"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Stack,
  Typography,
} from "@mui/material";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { Order, OrderStatus } from "@/lib/types/commerce";

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  confirmed: "preparing",
  preparing: "ready",
  ready: "dispatching",
};

export default function KitchenOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    const response = await fetch("/api/admin/orders", { cache: "no-store" });
    const payload = await response.json();
    if (!response.ok) {
      setError(payload.error?.message);
      return;
    }
    setOrders(payload.orders);
  }, []);
  useEffect(() => {
    void refresh();
    const interval = window.setInterval(refresh, 5000);
    return () => window.clearInterval(interval);
  }, [refresh]);

  async function transition(order: Order, status: OrderStatus) {
    const response = await fetch(`/api/admin/orders/${order.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message);
    await refresh();
  }

  async function refund(order: Order) {
    const reason = window.prompt("Refund reason");
    if (!reason) return;
    const response = await fetch(`/api/admin/orders/${order.id}/refund`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message);
    await refresh();
  }

  return (
    <>
      <AdminPageHeader
        title="Kitchen orders"
        description="New orders refresh every five seconds. Dispatch starts only after Porter confirms a booking."
        action={<Button onClick={refresh}>Refresh</Button>}
      />
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Stack spacing={2}>
        {orders.filter((order) => !["delivered", "cancelled", "failed"].includes(order.status)).map((order) => (
          <Card key={order.id}>
            <CardContent>
              <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={2}>
                <div>
                  <Typography variant="h5" fontWeight={900}>{order.orderNumber}</Typography>
                  <Typography color="text.secondary">
                    {order.address.recipientName} · {order.address.phone} · {order.address.pincode}
                  </Typography>
                </div>
                <Chip label={order.status.replaceAll("_", " ")} color="primary" />
              </Stack>
              <Divider sx={{ my: 2 }} />
              {order.items.map((item) => (
                <Typography key={item.lineId} py={0.5}>
                  <strong>{item.quantity}×</strong> {item.name}
                  {item.specialInstructions ? ` — ${item.specialInstructions}` : ""}
                </Typography>
              ))}
              <Stack direction="row" gap={1} mt={2} flexWrap="wrap">
                {nextStatus[order.status] && (
                  <Button variant="contained" onClick={() => transition(order, nextStatus[order.status]!)}>
                    Mark {nextStatus[order.status]!.replaceAll("_", " ")}
                  </Button>
                )}
                {["confirmed", "preparing", "ready"].includes(order.status) && (
                  <Button color="error" onClick={() => transition(order, "cancelled")}>Cancel</Button>
                )}
                <Button variant="outlined" onClick={() => window.print()}>Print ticket</Button>
                {order.paymentStatus === "captured" && (
                  <Button color="warning" variant="outlined" onClick={() => refund(order)}>Refund</Button>
                )}
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Stack>
    </>
  );
}
