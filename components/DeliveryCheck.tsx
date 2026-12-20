"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "@/context/LocaleContext";
import { isIndianPincode } from "@/lib/domain/storefront";
import styles from "@/app/page.module.css";

type Result = { text: string; tone: "idle" | "ok" | "error" };

export default function DeliveryCheck() {
  const { locale } = useLocale();
  const hi = locale === "hi";
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const pincode = code.trim();
    if (!isIndianPincode(pincode)) {
      setResult({ text: hi ? "सही 6 अंकों का पिनकोड डालें।" : "Enter a valid six-digit PIN code.", tone: "error" });
      return;
    }
    setPending(true);
    setResult(null);
    try {
      const response = await fetch(`/api/service-areas/${pincode}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      const body = await response.json();
      if (response.status === 422 && body.error?.code === "PINCODE_UNSUPPORTED") {
        setResult({ text: hi ? "इस पिनकोड पर अभी डिलीवरी नहीं है।" : "Delivery is not available to this PIN code yet.", tone: "error" });
      } else if (response.ok && body.serviceArea?.pincode === pincode) {
        setResult({ text: hi ? "यहाँ डिलीवरी उपलब्ध है। समय और अंतिम शुल्क चेकआउट पर दिखेंगे।" : "We deliver here. Choose a slot and confirm fees at checkout.", tone: "ok" });
      } else {
        throw new Error("Delivery check unavailable");
      }
    } catch {
      setResult({ text: hi ? "अभी डिलीवरी जाँच नहीं हो पाई। दोबारा कोशिश करें।" : "We couldn't check delivery right now. Please try again.", tone: "error" });
    } finally {
      setPending(false);
    }
  }

  return <section className={styles.delivery} aria-labelledby="delivery-title">
    <div><p className={styles.kicker}>{hi ? "ऑर्डर से पहले" : "Before you order"}</p>
      <h2 id="delivery-title">{hi ? "क्या हम आपके यहाँ पहुँचते हैं?" : "Do we deliver to you?"}</h2></div>
    <form onSubmit={check} noValidate>
      <label htmlFor="delivery-pincode">{hi ? "डिलीवरी का पिनकोड" : "Delivery PIN code"}</label>
      <div className={styles.pinControls}>
        <input id="delivery-pincode" inputMode="numeric" autoComplete="postal-code" maxLength={6} value={code} disabled={pending} onChange={(event) => { setCode(event.target.value); setResult(null); }} />
        <button className={styles.primary} disabled={pending}>{pending ? (hi ? "जाँच जारी है…" : "Checking…") : (hi ? "जाँचें" : "Check delivery")}</button>
      </div>
      <p className={styles.pinResult} role="status" data-tone={result?.tone}>{result?.text ?? ""}</p>
    </form>
  </section>;
}
