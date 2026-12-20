"use client";

import Image from "next/image";
import { useState } from "react";
import foodBlur from "@/lib/foodBlur.json";

export default function FoodPhoto({ src, alt, hero = false, eager = false, sizes = "(max-width: 600px) 100vw, (max-width: 1000px) 50vw, 32vw" }: {
  src: string; alt: string; hero?: boolean; eager?: boolean; sizes?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (failedSrc === src) {
    return <div className="food-photo-fallback" role={alt ? "img" : undefined} aria-label={alt ? `${alt}. Photo unavailable.` : undefined}><span aria-hidden="true">✳</span><small>SWADIKA KITCHEN</small></div>;
  }
  // Only local, versioned artwork is used. This avoids runtime image-optimizer dependencies.
  const name = /^\/(?:menu\/)?([a-z0-9-]+)\.(?:png|jpg)$/.exec(src)?.[1];
  const blur = name ? (foodBlur as Record<string, string>)[name] : undefined;
  if (!name || !blur) return <div className="food-photo-fallback" role={alt ? "img" : undefined} aria-label={alt ? `${alt}. Photo unavailable.` : undefined}><span aria-hidden="true">✳</span><small>SWADIKA KITCHEN</small></div>;
  return <Image src={`/food/${name}-960.webp`} loader={({ width }) => `/food/${name}-${width <= 480 ? 480 : 960}.webp`}
    alt={alt} fill sizes={sizes} preload={hero} loading={hero ? undefined : (eager ? "eager" : "lazy")} placeholder="blur" blurDataURL={blur} onError={() => setFailedSrc(src)} />;
}
