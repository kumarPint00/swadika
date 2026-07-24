"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  ConfirmationResult,
  RecaptchaVerifier,
  signInWithPhoneNumber,
} from "firebase/auth";
import { getFirebaseClientAuth, isFirebaseClientConfigured } from "@/lib/firebase/client";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { establishSession } = useAuth();
  const verifierRef = useRef<RecaptchaVerifier | null>(null);
  const [phone, setPhone] = useState("+91");
  const [otp, setOtp] = useState("");
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isFirebaseClientConfigured()) return;
    const auth = getFirebaseClientAuth();
    verifierRef.current = new RecaptchaVerifier(auth, "recaptcha-container", {
      size: "invisible",
    });
    return () => {
      verifierRef.current?.clear();
      verifierRef.current = null;
    };
  }, []);

  async function sendOtp() {
    setBusy(true);
    setMessage("");
    try {
      if (!verifierRef.current) throw new Error("Phone sign-in is not configured.");
      if (!/^\+91[6-9]\d{9}$/.test(phone)) {
        throw new Error("Enter a valid Indian mobile number.");
      }
      setConfirmation(
        await signInWithPhoneNumber(getFirebaseClientAuth(), phone, verifierRef.current),
      );
      setMessage("OTP sent. It may take a few seconds to arrive.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to send OTP.");
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp() {
    setBusy(true);
    setMessage("");
    try {
      if (!confirmation) throw new Error("Request an OTP first.");
      const credential = await confirmation.confirm(otp);
      await establishSession(await credential.user.getIdToken(true));
      const pendingProfile = sessionStorage.getItem("swadika_pending_profile");
      if (pendingProfile) {
        await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: pendingProfile,
        });
        sessionStorage.removeItem("swadika_pending_profile");
      }
      router.replace(searchParams.get("next") || "/menu");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The OTP could not be verified.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 8, md: 12 } }}>
      <Card>
        <CardContent sx={{ p: { xs: 3, md: 5 } }}>
          <Stack spacing={3}>
            <Box>
              <Typography variant="h3" fontWeight={800}>
                Sign in with phone
              </Typography>
              <Typography color="text.secondary" mt={1}>
                We use your verified number for order and delivery updates.
              </Typography>
            </Box>
            {!isFirebaseClientConfigured() && (
              <Alert severity="warning">
                Firebase phone authentication must be configured before sign-in can be used.
              </Alert>
            )}
            {message && <Alert severity={confirmation ? "info" : "error"}>{message}</Alert>}
            {!confirmation ? (
              <>
                <TextField
                  label="Mobile number"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value.replace(/\s/g, ""))}
                  inputProps={{ inputMode: "tel" }}
                />
                <Button
                  size="large"
                  variant="contained"
                  disabled={busy || !isFirebaseClientConfigured()}
                  onClick={sendOtp}
                >
                  {busy ? <CircularProgress size={22} /> : "Send OTP"}
                </Button>
              </>
            ) : (
              <>
                <TextField
                  label="6-digit OTP"
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputProps={{ inputMode: "numeric" }}
                />
                <Button
                  size="large"
                  variant="contained"
                  disabled={busy || otp.length !== 6}
                  onClick={verifyOtp}
                >
                  {busy ? <CircularProgress size={22} /> : "Verify and continue"}
                </Button>
                <Button onClick={() => setConfirmation(null)}>Use another number</Button>
              </>
            )}
            <Box id="recaptcha-container" />
          </Stack>
        </CardContent>
      </Card>
    </Container>
  );
}
