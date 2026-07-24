"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

export interface Review {
  id: string;
  dishId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  images?: string[];
  createdAt: Date;
  helpful: number;
  verified: boolean;
}

type ReviewContextType = {
  reviews: Review[];
  addReview: (dishId: string, rating: number, comment: string, images?: string[]) => Promise<void>;
  getReviewsForDish: (dishId: string) => Review[];
  getAverageRating: (dishId: string) => number;
  markHelpful: (reviewId: string) => Promise<void>;
};

const ReviewContext = createContext<ReviewContextType | null>(null);

export function ReviewProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { success, error } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);
  const refresh = useCallback(async () => {
    const response = await fetch("/api/reviews");
    if (!response.ok) return;
    const payload = await response.json();
    setReviews(
      payload.reviews.map((review: Record<string, unknown>) => ({
        ...review,
        dishId: review.menuItemId,
        createdAt: new Date(String(review.createdAt)),
      })) as Review[],
    );
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const addReview = useCallback(async (dishId: string, rating: number, comment: string) => {
    if (!isAuthenticated) {
      error("Please sign in to add a review");
      return;
    }
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ menuItemId: dishId, rating, comment }),
    });
    const payload = await response.json();
    if (!response.ok) {
      error(payload.error?.message || "Unable to add review");
      return;
    }
    await refresh();
    success("Review added");
  }, [isAuthenticated, error, refresh, success]);
  const getReviewsForDish = useCallback(
    (dishId: string) => reviews.filter((review) => review.dishId === dishId),
    [reviews],
  );
  const getAverageRating = useCallback((dishId: string) => {
    const items = getReviewsForDish(dishId);
    return items.length ? items.reduce((sum, review) => sum + review.rating, 0) / items.length : 0;
  }, [getReviewsForDish]);
  const markHelpful = useCallback(async () => {
    // Helpful votes require a dedicated anti-abuse identity model; no client-only increments.
  }, []);
  const value = useMemo(
    () => ({ reviews, addReview, getReviewsForDish, getAverageRating, markHelpful }),
    [reviews, addReview, getReviewsForDish, getAverageRating, markHelpful],
  );
  return <ReviewContext.Provider value={value}>{children}</ReviewContext.Provider>;
}

export function useReviews() {
  const context = useContext(ReviewContext);
  if (!context) throw new Error("useReviews must be used inside ReviewProvider");
  return context;
}
