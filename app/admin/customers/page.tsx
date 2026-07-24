"use client";

import { useEffect, useMemo, useState } from "react";
import { Alert, Card, CardContent, Stack, TextField, Typography } from "@mui/material";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import type { UserProfile } from "@/lib/types/commerce";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    fetch("/api/admin/customers")
      .then(async (response) => {
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error?.message);
        setCustomers(payload.customers);
      })
      .catch((reason) => setError(reason.message));
  }, []);
  const filtered = useMemo(
    () =>
      customers.filter((customer) =>
        `${customer.name} ${customer.phone} ${customer.email}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [customers, search],
  );
  return (
    <>
      <AdminPageHeader
        title="Customers"
        description="Verified customer accounts and auditable reward balances."
        action={<TextField size="small" label="Search" value={search} onChange={(event) => setSearch(event.target.value)} />}
      />
      {error && <Alert severity="error">{error}</Alert>}
      <Stack spacing={1.5}>
        {filtered.map((customer) => (
          <Card key={customer.id}><CardContent>
            <Typography variant="h6" fontWeight={900}>{customer.name || "Unnamed customer"}</Typography>
            <Typography color="text.secondary">{customer.phone} {customer.email ? `· ${customer.email}` : ""}</Typography>
            <Typography mt={1}>{customer.rewardsBalance} reward points</Typography>
          </CardContent></Card>
        ))}
      </Stack>
    </>
  );
}

