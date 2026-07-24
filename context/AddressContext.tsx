"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export interface Address {
  id: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  isDefault?: boolean;
  type: "home" | "work" | "other";
  latitude?: number;
  longitude?: number;
}

type AddressContextType = {
  addresses: Address[];
  defaultAddress: Address | null;
  loading: boolean;
  addAddress: (address: Omit<Address, "id">) => Promise<void>;
  updateAddress: (id: string, address: Partial<Address>) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
};

const AddressContext = createContext<AddressContextType | null>(null);

function fromApi(input: Record<string, unknown>): Address {
  return {
    id: String(input.id),
    name: String(input.recipientName ?? ""),
    phone: String(input.phone ?? ""),
    addressLine1: String(input.line1 ?? ""),
    addressLine2: input.line2 ? String(input.line2) : undefined,
    city: String(input.city ?? ""),
    state: String(input.state ?? ""),
    pincode: String(input.pincode ?? ""),
    landmark: input.landmark ? String(input.landmark) : undefined,
    isDefault: Boolean(input.isDefault),
    type: (input.label as Address["type"]) || "home",
    latitude: input.latitude as number | undefined,
    longitude: input.longitude as number | undefined,
  };
}

export function AddressProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { success } = useToast();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setAddresses([]);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/addresses", { cache: "no-store" });
      if (response.ok) {
        const payload = await response.json();
        setAddresses(payload.addresses.map(fromApi));
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addAddress = useCallback(
    async (address: Omit<Address, "id">) => {
      const response = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: address.type,
          recipientName: address.name,
          phone: address.phone.startsWith("+91") ? address.phone : `+91${address.phone}`,
          line1: address.addressLine1,
          line2: address.addressLine2,
          city: address.city,
          state: address.state,
          pincode: address.pincode,
          landmark: address.landmark,
          isDefault: address.isDefault,
          latitude: address.latitude,
          longitude: address.longitude,
        }),
      });
      if (!response.ok) throw new Error("Unable to save address.");
      await refresh();
      success("Address saved");
    },
    [refresh, success],
  );

  const updateAddress = useCallback(async () => {
    throw new Error("Address editing is not available yet. Delete and add the address again.");
  }, []);

  const deleteAddress = useCallback(
    async (id: string) => {
      const response = await fetch(`/api/addresses/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Unable to delete address.");
      await refresh();
      success("Address deleted");
    },
    [refresh, success],
  );

  const setDefaultAddress = useCallback(async () => {
    throw new Error("Default address changes are saved when an address is edited.");
  }, []);

  const defaultAddress = addresses.find((address) => address.isDefault) ?? addresses[0] ?? null;
  const value = useMemo(
    () => ({
      addresses,
      defaultAddress,
      loading,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      refresh,
    }),
    [
      addresses,
      defaultAddress,
      loading,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      refresh,
    ],
  );

  return <AddressContext.Provider value={value}>{children}</AddressContext.Provider>;
}

export function useAddresses() {
  const context = useContext(AddressContext);
  if (!context) throw new Error("useAddresses must be used inside AddressProvider");
  return context;
}
