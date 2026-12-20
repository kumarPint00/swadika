"use client";

import { useState, type FormEvent } from "react";
import { useLocale } from "@/context/LocaleContext";
import styles from "./contact.module.css";

export default function ContactPage() {
  const { locale } = useLocale();
  const hi = locale === "hi";
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"idle" | "done" | "failed">("idle");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form));
    setBusy(true);
    setResult("idle");
    try {
      const response = await fetch("/api/leads", {
        method: "POST", headers: {"Content-Type":"application/json"},
        body: JSON.stringify({type:"contact", ...payload}), signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error("Contact request failed");
      setResult("done");
      form.reset();
    } catch {
      setResult("failed");
    } finally {
      setBusy(false);
    }
  }
  return <main className={styles.page}><div className="sw-shell">
    <header className={styles.hero}><p>{hi ? "स्वादिका डिलाइट्स" : "Swadika Delights"}</p><h1>{hi ? "रसोई से बात करें" : "Talk to the kitchen."}</h1>
      <span>{hi ? "अपने ऑर्डर, डिलीवरी या किसी खास मौके के बारे में पूछें।" : "Ask about your order, delivery or food for a special occasion."}</span></header>
    <div className={styles.grid}>
      <section className={styles.info} aria-labelledby="contact-kitchen"><h2 id="contact-kitchen">{hi ? "संपर्क" : "Get in touch"}</h2>
        <p>A-64 Himalaya Enclave<br />Khora Colony</p>
        <a href="tel:+919958382202">+91 99583 82202</a>
        <a href="mailto:swadikadelights@gmail.com">swadikadelights@gmail.com</a>
        <a href="https://www.google.com/maps/search/?api=1&query=A-64+Himalaya+Enclave+Khora+Colony+Ghaziabad" target="_blank" rel="noreferrer">{hi ? "मैप में खोलें ↗" : "Open address in Maps ↗"}</a>
        <a href="https://wa.me/919958382202" target="_blank" rel="noreferrer">WhatsApp ↗</a>
      </section>
      <section className={styles.card} aria-labelledby="contact-form-title"><h2 id="contact-form-title">{hi ? "संदेश लिखें" : "Send an enquiry"}</h2>
        <form className={styles.form} onSubmit={submit}>
          <label>{hi ? "नाम" : "Name"}<input name="name" autoComplete="name" minLength={2} maxLength={80} required /></label>
          <label>{hi ? "फ़ोन" : "Phone"}<input name="phone" type="tel" autoComplete="tel" minLength={10} maxLength={15} required /></label>
          <label className={styles.full}>{hi ? "ईमेल (वैकल्पिक)" : "Email (optional)"}<input name="email" type="email" autoComplete="email" maxLength={150} /></label>
          <label className={styles.full}>{hi ? "संदेश" : "Message"}<textarea name="message" rows={5} maxLength={2000} required /></label>
          <div className={styles.full}><button disabled={busy}>{busy ? (hi ? "भेज रहे हैं…" : "Sending…") : (hi ? "संदेश भेजें" : "Send enquiry")}</button></div>
          {result !== "idle" && <p className={styles.full} role={result === "failed" ? "alert" : "status"}>{result === "done" ? (hi ? "आपका संदेश मिल गया।" : "Your enquiry was received.") : (hi ? "संदेश नहीं भेजा गया। दोबारा कोशिश करें या हमें कॉल करें।" : "We couldn’t send your enquiry. Try again or call the kitchen.")}</p>}
        </form>
      </section>
    </div>
  </div></main>;
}
