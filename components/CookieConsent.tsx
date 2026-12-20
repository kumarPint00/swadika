"use client";
import { useEffect, useState } from "react";
import { SpeedInsights } from "@vercel/speed-insights/next";

export default function CookieConsent() {
  const [choice, setChoice] = useState<"loading" | "ask" | "yes" | "no">("loading");
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("swadika-performance-choice");
        setChoice(saved === "yes" || saved === "no" ? saved : "ask");
      } catch { setChoice("no"); }
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  function choose(value: "yes" | "no") {
    try { localStorage.setItem("swadika-performance-choice", value); } catch { /* Choice still applies to this visit. */ }
    setChoice(value);
  }
  if (choice === "yes") return <SpeedInsights />;
  if (choice !== "ask") return null;
  return <aside className="sw-consent" aria-label="Optional performance analytics">
    <p>Help us measure page speed? Your choice won’t affect ordering.</p>
    <div><button type="button" onClick={() => choose("no")}>Not now</button><button type="button" onClick={() => choose("yes")}>Allow</button></div>
  </aside>;
}
