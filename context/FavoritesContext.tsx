"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

type FavoritesContextType = {
  favorites: string[];
  toggleFavorite: (dishId: string) => Promise<void>;
  isFavorite: (dishId: string) => boolean;
};

const FavoritesContext = createContext<FavoritesContextType | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { success } = useToast();
  const [favorites, setFavorites] = useState<string[]>([]);
  useEffect(() => {
    if (!isAuthenticated) {
      setFavorites([]);
      return;
    }
    fetch("/api/favorites")
      .then((response) => response.json())
      .then((payload) => setFavorites(payload.favorites ?? []));
  }, [isAuthenticated]);
  const toggleFavorite = useCallback(async (dishId: string) => {
    if (!isAuthenticated) throw new Error("Sign in to save favorites.");
    const favorite = !favorites.includes(dishId);
    const response = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ menuItemId: dishId, favorite }),
    });
    if (!response.ok) throw new Error("Unable to update favorite.");
    setFavorites((current) => favorite ? [...current, dishId] : current.filter((id) => id !== dishId));
    success(favorite ? "Added to favorites" : "Removed from favorites");
  }, [favorites, isAuthenticated, success]);
  const value = useMemo(() => ({
    favorites,
    toggleFavorite,
    isFavorite: (dishId: string) => favorites.includes(dishId),
  }), [favorites, toggleFavorite]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used inside FavoritesProvider");
  return context;
}
