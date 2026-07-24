"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material";
import { LocalShipping, Refresh, Replay } from "@mui/icons-material";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import type { Order } from "@/lib/types/commerce";

const statusOrder = [
  "payment_pending",
  "confirmed",
  "preparing",
  "ready",
  "dispatching",
  "dispatched",
  "delivered",
];

function rupees(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(paise / 100);
}

export default function OrdersPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { add } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const response = await fetch("/api/orders", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error?.message);
      setOrders(payload.orders);
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refresh();
    const interval = window.setInterval(refresh, 15000);
    return () => window.clearInterval(interval);
  }, [refresh]);

  const activeOrder = useMemo(
    () => orders.find((order) => !["delivered", "cancelled", "failed"].includes(order.status)),
    [orders],
  );

  async function reorder(order: Order) {
    for (const item of order.items) {
      await add({
        id: item.menuItemId,
        name: item.name,
        qty: item.quantity,
        price: item.unitPricePaise / 100,
        image: item.image,
      });
    }
  }

  if (!authLoading && !isAuthenticated) {
    return (
      <Container maxWidth="sm" sx={{ py: 12, textAlign: "center" }}>
        <Typography variant="h3" fontWeight={800} gutterBottom>Track your meals</Typography>
        <Typography color="text.secondary" mb={4}>Sign in to see live kitchen and delivery updates.</Typography>
        <Button component={Link} href="/login?next=/orders" variant="contained">Sign in with phone</Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: { xs: 5, md: 8 } }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h2" fontWeight={800}>Your orders</Typography>
        <Button startIcon={<Refresh />} onClick={refresh}>Refresh</Button>
      </Stack>
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {loading ? (
        <Box textAlign="center" py={10}><CircularProgress /></Box>
      ) : !orders.length ? (
        <Alert severity="info">
          No orders yet. <Link href="/menu">Explore the menu</Link>.
        </Alert>
      ) : (
        <Stack spacing={3}>
          {orders.map((order) => {
            const progress = Math.max(
              5,
              ((statusOrder.indexOf(order.status) + 1) / statusOrder.length) * 100,
            );
            return (
              <Card key={order.id} variant={activeOrder?.id === order.id ? "elevation" : "outlined"}>
                <CardContent>
                  <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={2}>
                    <Box>
                      <Typography variant="h5" fontWeight={800}>{order.orderNumber}</Typography>
                      <Typography color="text.secondary">
                        {new Date(order.createdAt).toLocaleString("en-IN")}
                      </Typography>
                    </Box>
                    <Stack direction="row" gap={1} alignItems="center">
                      <Chip
                        color={order.status === "delivered" ? "success" : order.status === "failed" ? "error" : "primary"}
                        label={order.status.replaceAll("_", " ")}
                      />
                      <Typography fontWeight={800}>{rupees(order.totals.totalPaise)}</Typography>
                    </Stack>
                  </Stack>
                  {!["cancelled", "failed"].includes(order.status) && (
                    <LinearProgress variant="determinate" value={progress} sx={{ my: 2, height: 8, borderRadius: 5 }} />
                  )}
                  <Stack divider={<Divider />}>
                    {order.items.map((item) => (
                      <Stack key={item.lineId} direction="row" justifyContent="space-between" py={1.5}>
                        <Typography>{item.quantity} × {item.name}</Typography>
                        <Typography>{rupees(item.unitPricePaise * item.quantity)}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                  <Divider sx={{ my: 2 }} />
                  <Stack spacing={1}>
                    {order.timeline.slice(-3).map((entry) => (
                      <Box key={`${entry.status}-${entry.at}`}>
                        <Typography fontWeight={700}>{entry.message}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(entry.at).toLocaleTimeString("en-IN")}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                  <Stack direction={{ xs: "column", sm: "row" }} gap={1.5} mt={3}>
                    <Button startIcon={<Replay />} variant="outlined" onClick={() => reorder(order)}>
                      Reorder
                    </Button>
                    {order.deliveryBookingId && (
                      <Button startIcon={<LocalShipping />} variant="outlined">
                        Delivery booked
                      </Button>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}
    </Container>
  );
}
