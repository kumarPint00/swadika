"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { MAX_CART_QUANTITY, setGuestQuantity } from "@/lib/domain/storefront";
import type { Cart as ServerCart } from "@/lib/types/commerce";

export type CartItem = {
  id: string;
  lineId?: string;
  name: string;
  qty: number;
  price: number;
  image?: string;
};

type CartContextValue = {
  cart: CartItem[];
  serverCart: ServerCart | null;
  loading: boolean;
  add: (item: CartItem) => Promise<void>;
  remove: (id: string) => Promise<void>;
  clear: () => Promise<void>;
  updateQuantity: (lineId: string, quantity: number) => Promise<void>;
  applyPromo: (promoCode: string) => Promise<void>;
  refresh: () => Promise<void>;
};

const CartContext = createContext<CartContextValue | null>(null);

function toLegacyCart(cart: ServerCart): CartItem[] {
  return cart.items.map((item) => ({
    id: item.menuItemId,
    lineId: item.lineId,
    name: item.name,
    qty: item.quantity,
    price: item.unitPricePaise / 100,
    image: item.image,
  }));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [guestItems, setGuestItems] = useState<CartItem[]>([]);
  const [serverCart, setServerCart] = useState<ServerCart | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setServerCart(null);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/cart", { cache: "no-store" });
      if (response.ok) {
        const payload = await response.json();
        setServerCart(payload.cart);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const mutate = useCallback(
    async (body: Record<string, unknown>) => {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error?.message || "Unable to update cart.");
      }
      setServerCart(payload.cart);
    },
    [],
  );

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      setServerCart(null);
      return;
    }
    async function hydrate() {
      setLoading(true);
      try {
        for (const item of guestItems) {
          await mutate({ action: "add", menuItemId: item.id, quantity: item.qty });
        }
        setGuestItems([]);
        await refresh();
      } finally {
        setLoading(false);
      }
    }
    void hydrate();
  }, [authLoading, isAuthenticated, guestItems, mutate, refresh]);

  const add = useCallback(
    async (item: CartItem) => {
      if (!isAuthenticated) {
        setGuestItems((current) => {
          const existing = current.find((candidate) => candidate.id === item.id);
          return existing
            ? current.map((candidate) =>
                candidate.id === item.id
                  ? { ...candidate, qty: Math.min(MAX_CART_QUANTITY, candidate.qty + item.qty) }
                  : candidate,
              )
            : [...current, item];
        });
        return;
      }
      await mutate({ action: "add", menuItemId: item.id, quantity: item.qty });
    },
    [isAuthenticated, mutate],
  );

  const remove = useCallback(
    async (id: string) => {
      const line = serverCart?.items.find(
        (item) => item.lineId === id || item.menuItemId === id,
      );
      if (!isAuthenticated || !line) {
        setGuestItems((current) => current.filter((item) => item.id !== id));
        return;
      }
      await mutate({ action: "remove", lineId: line.lineId });
    },
    [isAuthenticated, mutate, serverCart],
  );

  const clear = useCallback(async () => {
    setGuestItems([]);
    if (isAuthenticated) await mutate({ action: "clear" });
  }, [isAuthenticated, mutate]);

  const updateQuantity = useCallback(
    async (lineId: string, quantity: number) => {
      if (!isAuthenticated) {
        setGuestItems((items) => setGuestQuantity(items, lineId, quantity));
        return;
      }
      await mutate(quantity <= 0 ? { action: "remove", lineId } : { action: "update", lineId, quantity });
    },
    [isAuthenticated, mutate],
  );

  const applyPromo = useCallback(
    async (promoCode: string) => {
      await mutate({ action: "applyPromo", promoCode });
    },
    [mutate],
  );

  const cart = useMemo(
    () => (serverCart ? toLegacyCart(serverCart) : guestItems),
    [serverCart, guestItems],
  );
  const value = useMemo(
    () => ({
      cart,
      serverCart,
      loading,
      add,
      remove,
      clear,
      updateQuantity,
      applyPromo,
      refresh,
    }),
    [cart, serverCart, loading, add, remove, clear, updateQuantity, applyPromo, refresh],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
