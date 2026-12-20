"use client";

import { useEffect, useMemo, useState } from "react";
import Script from "next/script";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  FormControl,
  FormControlLabel,
  IconButton,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Add, Delete, Remove, Schedule } from "@mui/icons-material";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useAddresses } from "@/context/AddressContext";
import type { DeliverySlot } from "@/lib/types/commerce";

type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = {
  open: () => void;
  on: (event: string, callback: () => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function rupees(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

export default function CartPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const {
    cart,
    serverCart,
    loading,
    remove,
    clear,
    updateQuantity,
    applyPromo,
  } = useCart();
  const { addresses, defaultAddress } = useAddresses();
  const [selectedAddress, setSelectedAddress] = useState(defaultAddress?.id ?? "");
  const [promo, setPromo] = useState("");
  const [slotMode, setSlotMode] = useState<"asap" | "scheduled">("asap");
  const [slotId, setSlotId] = useState("");
  const [slots, setSlots] = useState<DeliverySlot[]>([]);
  const [serviceMessage, setServiceMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedAddress && defaultAddress) setSelectedAddress(defaultAddress.id);
  }, [defaultAddress, selectedAddress]);

  useEffect(() => {
    const date = new Date().toISOString().slice(0, 10);
    fetch(`/api/delivery-slots?date=${date}`)
      .then((response) => response.json())
      .then((payload) => setSlots(payload.slots ?? []))
      .catch(() => setSlots([]));
  }, []);

  const address = addresses.find((item) => item.id === selectedAddress);
  useEffect(() => {
    if (!address?.pincode) {
      setServiceMessage("");
      return;
    }
    fetch(`/api/service-areas/${address.pincode}`)
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error?.message);
        setServiceMessage(
          `Delivery available · about ${payload.serviceArea.estimatedMinutes} minutes`,
        );
      })
      .catch((reason) => setServiceMessage(reason.message || "Delivery unavailable"));
  }, [address?.pincode]);

  const displayedTotals = useMemo(
    () =>
      serverCart?.totals ?? {
        subtotalPaise: cart.reduce((sum, item) => sum + item.price * item.qty * 100, 0),
        discountPaise: 0,
        deliveryFeePaise: 0,
        taxPaise: 0,
        totalPaise: cart.reduce((sum, item) => sum + item.price * item.qty * 100, 0),
      },
    [serverCart, cart],
  );

  async function abandon(orderId: string) {
    await fetch(`/api/checkout/${orderId}/abandon`, { method: "POST" }).catch(() => {});
  }

  async function checkout() {
    setError("");
    if (!isAuthenticated) {
      router.push("/login?next=/cart");
      return;
    }
    if (!address) {
      setError("Add or select a delivery address before payment.");
      return;
    }
    if (slotMode === "scheduled" && !slotId) {
      setError("Choose an available delivery slot.");
      return;
    }
    if (!window.Razorpay) {
      setError("The payment window is still loading. Please try again.");
      return;
    }

    setBusy(true);
    let createdOrderId = "";
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          address: {
            id: address.id,
            label: address.type,
            recipientName: address.name,
            phone: address.phone.startsWith("+91") ? address.phone : `+91${address.phone}`,
            line1: address.addressLine1,
            line2: address.addressLine2,
            landmark: address.landmark,
            city: address.city,
            state: address.state,
            pincode: address.pincode,
            latitude: address.latitude,
            longitude: address.longitude,
          },
          slot: slotMode === "asap" ? { type: "asap" } : { type: "scheduled", slotId },
          idempotencyKey: crypto.randomUUID(),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error?.message || "Checkout failed.");
      createdOrderId = payload.order.id;
      const razorpay = new window.Razorpay({
        key: payload.razorpay.key,
        amount: payload.razorpay.amountPaise,
        currency: "INR",
        name: "Swadika Delights",
        description: `Order ${payload.order.orderNumber}`,
        order_id: payload.razorpay.orderId,
        prefill: {
          name: address.name,
          contact: address.phone,
          email: user?.email,
        },
        theme: { color: "#24483A" },
        handler: async (payment: RazorpayResponse) => {
          const verification = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: payload.order.id,
              razorpayOrderId: payment.razorpay_order_id,
              razorpayPaymentId: payment.razorpay_payment_id,
              razorpaySignature: payment.razorpay_signature,
            }),
          });
          if (!verification.ok) {
            setError("Payment was received but verification is pending. Check your orders.");
            return;
          }
          await clear();
          router.push(`/orders?order=${payload.order.id}`);
        },
        modal: {
          ondismiss: () => {
            void abandon(payload.order.id);
            setBusy(false);
          },
        },
      });
      razorpay.open();
      razorpay.on("payment.failed", () => {
        void abandon(payload.order.id);
        setError("Payment failed. No order was confirmed.");
        setBusy(false);
      });
    } catch (reason) {
      if (createdOrderId) await abandon(createdOrderId);
      setError(reason instanceof Error ? reason.message : "Checkout failed.");
      setBusy(false);
    }
  }

  if (!cart.length && !loading) {
    return (
      <Container maxWidth="sm" sx={{ py: 12, textAlign: "center" }}>
        <Typography variant="h3" fontWeight={800} gutterBottom>
          Your cart is empty
        </Typography>
        <Typography color="text.secondary" mb={4}>
          Choose something freshly prepared from today&apos;s menu.
        </Typography>
        <Button component={Link} href="/menu" variant="contained" size="large">
          Browse menu
        </Button>
      </Container>
    );
  }

  return (
    <>
      {isAuthenticated && <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" />}
      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
        <Typography component="h1" variant="h2" fontWeight={700} mb={{ xs: 2, md: 4 }} sx={{ fontSize: { xs: "2.25rem", md: "3.25rem" } }}>
          Secure checkout
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
        {!isAuthenticated && (
          <Alert severity="info" sx={{ mb: 3 }}>
            Your selections are ready. Sign in with phone OTP to check availability and pay.
          </Alert>
        )}
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1.5fr 1fr" }, gap: 4 }}>
          <Stack spacing={3}>
            <Card>
              <CardContent>
                <Typography variant="h5" fontWeight={700} mb={2}>Your food</Typography>
                <Stack divider={<Divider />}>
                  {cart.map((item) => (
                    <Stack key={item.lineId ?? item.id} direction="row" alignItems="center" spacing={{ xs: 0.25, sm: 1.5 }} py={1.5}>
                      <Box flex={1} minWidth={0} sx={{ overflowWrap: "anywhere" }}>
                        <Typography fontWeight={700}>{item.name}</Typography>
                        <Typography color="text.secondary">{rupees(item.price * 100)} each</Typography>
                      </Box>
                      <IconButton
                        aria-label={`Reduce ${item.name}`}
                        onClick={() => updateQuantity(item.lineId ?? item.id, item.qty - 1).catch((error) => setError(error.message))}
                      >
                        <Remove />
                      </IconButton>
                      <Typography>{item.qty}</Typography>
                      <IconButton
                        aria-label={`Add another ${item.name}`}
                        disabled={!item.lineId && item.qty >= 20}
                        onClick={() => updateQuantity(item.lineId ?? item.id, item.qty + 1).catch((error) => setError(error.message))}
                      >
                        <Add />
                      </IconButton>
                      <IconButton aria-label={`Remove ${item.name}`} onClick={() => remove(item.lineId ?? item.id)}>
                        <Delete />
                      </IconButton>
                    </Stack>
                  ))}
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h5" fontWeight={700} mb={2}>Delivery address</Typography>
                {!addresses.length ? (
                  <Alert severity="warning">
                    Add an address from your <Link href="/profile">profile</Link> before payment.
                  </Alert>
                ) : (
                  <RadioGroup value={selectedAddress} onChange={(event) => setSelectedAddress(event.target.value)}>
                    {addresses.map((item) => (
                      <FormControlLabel
                        key={item.id}
                        value={item.id}
                        control={<Radio />}
                        label={`${item.name} · ${item.addressLine1}, ${item.pincode}`}
                      />
                    ))}
                  </RadioGroup>
                )}
                {serviceMessage && (
                  <Alert severity={serviceMessage.startsWith("Delivery available") ? "success" : "warning"} sx={{ mt: 2 }}>
                    {serviceMessage}
                  </Alert>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h5" fontWeight={700} mb={2}>Delivery time</Typography>
                <FormControl>
                  <RadioGroup
                    value={slotMode}
                    onChange={(event) => setSlotMode(event.target.value as "asap" | "scheduled")}
                  >
                    <FormControlLabel value="asap" control={<Radio />} label="As soon as possible" />
                    <FormControlLabel value="scheduled" control={<Radio />} label="Schedule for later" />
                  </RadioGroup>
                </FormControl>
                {slotMode === "scheduled" && (
                  <Stack direction="row" gap={1} flexWrap="wrap" mt={2}>
                    {slots.length ? slots.map((slot) => (
                      <Chip
                        key={slot.id}
                        icon={<Schedule />}
                        label={`${slot.startsAt}–${slot.endsAt}`}
                        color={slotId === slot.id ? "primary" : "default"}
                        onClick={() => setSlotId(slot.id)}
                      />
                    )) : <Alert severity="info">No scheduled slots are available today.</Alert>}
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Stack>

          <Card sx={{ alignSelf: "start", position: { md: "sticky" }, top: { md: 24 } }}>
            <CardContent>
              <Typography variant="h5" fontWeight={700} mb={3}>Payment summary</Typography>
              <Stack direction="row" gap={1} mb={3}>
                <TextField
                  size="small"
                  label="Promo code"
                  value={promo}
                  onChange={(event) => setPromo(event.target.value.toUpperCase())}
                />
                <Button variant="outlined" onClick={() => applyPromo(promo)}>Apply</Button>
              </Stack>
              <Stack spacing={1.5}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography>Subtotal</Typography>
                  <Typography>{rupees(displayedTotals.subtotalPaise)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography>Discount</Typography>
                  <Typography color="success.main">−{rupees(displayedTotals.discountPaise)}</Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  Delivery and GST are recalculated from your verified pincode before payment.
                </Typography>
                <Divider />
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="h6" fontWeight={800}>Current total</Typography>
                  <Typography variant="h6" fontWeight={800}>{rupees(displayedTotals.totalPaise)}</Typography>
                </Stack>
              </Stack>
              <Button
                fullWidth
                size="large"
                variant="contained"
                sx={{ mt: 3 }}
                disabled={busy || loading || !cart.length}
                onClick={checkout}
              >
                {busy ? <CircularProgress size={24} /> : isAuthenticated ? "Pay securely with Razorpay" : "Sign in to continue"}
              </Button>
              <Button fullWidth color="inherit" sx={{ mt: 1 }} onClick={() => clear()}>
                Clear cart
              </Button>
            </CardContent>
          </Card>
        </Box>
      </Container>
    </>
  );
}

