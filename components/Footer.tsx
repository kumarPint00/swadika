"use client";

import Link from "next/link";
import { useLocale } from "@/context/LocaleContext";

export default function Footer() {
  const { locale, t } = useLocale();
  const hi = locale === "hi";
  return <footer className="sw-footer"><div className="sw-shell">
    <div className="sw-footer-grid">
      <div><Link className="sw-footer-brand" href="/">Swadika<span>.</span></Link><p>{hi ? "खोड़ा कॉलोनी से घर जैसा बिहारी खाना।" : "Bihari and North Indian food, made from our kitchen in Khora Colony."}</p><small>FSSAI 22725105001188</small></div>
      <nav aria-label="Explore Swadika"><h2>{hi ? "देखें" : "Explore"}</h2><Link href="/menu">{t("header.menu")}</Link><Link href="/blog">{t("header.recipes")}</Link><Link href="/subscriptions">{t("header.subscriptions")}</Link><Link href="/catering">{hi ? "कैटरिंग" : "Catering"}</Link></nav>
      <nav aria-label="Swadika support"><h2>{hi ? "सहायता" : "Support"}</h2><Link href="/orders">{t("header.myOrders")}</Link><Link href="/#faq">{hi ? "सामान्य सवाल" : "FAQs"}</Link><Link href="/contact">{t("header.contact")}</Link><a href="tel:+919958382202">+91 99583 82202</a></nav>
      <div><h2>{hi ? "हमारी रसोई" : "The kitchen"}</h2><p>A-64 Himalaya Enclave,<br />Khora Colony</p><a href="mailto:swadikadelights@gmail.com">swadikadelights@gmail.com</a></div>
    </div>
    <div className="sw-footer-end"><span>© {new Date().getUTCFullYear()} Swadika Delights</span><span>{hi ? "बिहार का स्वाद • खोड़ा कॉलोनी" : "Rooted in Bihar · Based in Khora Colony"}</span></div>
  </div></footer>;
}
