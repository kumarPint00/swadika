"use client";

import { Alert, Button, Container, Stack, Typography } from "@mui/material";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container maxWidth="sm" sx={{ py: 12 }}>
      <Stack spacing={3}>
        <Typography variant="h3" fontWeight={900}>Something went wrong</Typography>
        <Alert severity="error">{error.message || "The page could not be loaded."}</Alert>
        <Button variant="contained" onClick={reset}>Try again</Button>
      </Stack>
    </Container>
  );
}

