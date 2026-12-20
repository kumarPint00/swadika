"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Drawer, Menu, MenuItem } from "@mui/material";
import { Brightness4, Close, MenuRounded, ShoppingBagOutlined } from "@mui/icons-material";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useColorMode } from "@/context/ColorModeContent";
import { useLocale } from "@/context/LocaleContext";

export default function Header() {
  const path = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const { cart } = useCart();
  const { toggle } = useColorMode();
  const { locale, setLocale, t } = useLocale();
  const hi = locale === "hi";
  const [drawer, setDrawer] = useState(false);
  const [account, setAccount] = useState<HTMLElement | null>(null);
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const nav = [
    ["/menu", t("header.menu")], ["/blog", t("header.recipes")],
    ["/subscriptions", t("header.subscriptions")], ["/about", t("header.about")], ["/contact", t("header.contact")],
  ];
  const accountLinks = [["/profile", t("header.profile")], ["/orders", t("header.myOrders")], ["/rewards", t("header.rewards")], ["/menu?saved=1", t("header.favorites")]];
  return <header className="sw-header">
    <div className="sw-shell sw-header-inner">
      <Link className="sw-brand" href="/" aria-label="Swadika Delights home">
        <Image src="/food/brand-160.webp" alt="" width={42} height={42} unoptimized />
        <span>Swadika<strong>{hi ? "घरेलू डिलाइट्स" : "DELIGHTS"}</strong></span>
      </Link>
      <nav className="sw-nav" aria-label={hi ? "मुख्य नेविगेशन" : "Main navigation"}>{nav.map(([href, title]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>{title}</Link>)}</nav>
      <div className="sw-tools">
        <button type="button" className="sw-icon sw-lang" aria-label={hi ? "Switch to English" : "हिंदी में पढ़ें"} onClick={() => setLocale(hi ? "en" : "hi")}>{hi ? "EN" : "हिं"}</button>
        <button type="button" className="sw-icon sw-theme" aria-label="Switch color theme" onClick={toggle}><Brightness4 fontSize="small" /></button>
        {isAuthenticated ? <button className="sw-icon sw-login" type="button" aria-haspopup="menu" aria-expanded={Boolean(account)} onClick={(event) => setAccount(event.currentTarget)} aria-label={t("header.profile")}>{user?.name?.[0]?.toUpperCase() || "A"}</button> : <Link className="sw-login sw-signin" href="/login">{t("header.signIn")}</Link>}
        <Link href="/cart" className="sw-icon sw-cart" aria-label={hi ? `कार्ट, ${count} आइटम` : `Cart, ${count} items`}><ShoppingBagOutlined fontSize="small" />{count > 0 && <span aria-hidden="true">{count}</span>}</Link>
        <button type="button" className="sw-icon sw-more" onClick={() => setDrawer(true)} aria-expanded={drawer} aria-label={hi ? "नेविगेशन खोलें" : "Open navigation"}><MenuRounded /></button>
      </div>
      <Menu anchorEl={account} open={Boolean(account)} onClose={() => setAccount(null)}>
        {accountLinks.map(([href, title]) => <MenuItem component={Link} key={href} href={href} onClick={() => setAccount(null)}>{title}</MenuItem>)}
        <MenuItem onClick={() => { setAccount(null); void logout(); }}>{t("header.signOut")}</MenuItem>
      </Menu>
      <Drawer anchor="right" open={drawer} onClose={() => setDrawer(false)}>
        <div className="sw-drawer">
          <div className="sw-drawer-title"><strong>{hi ? "स्वादिका" : "Swadika Delights"}</strong><button type="button" className="sw-icon" aria-label="Close navigation" onClick={() => setDrawer(false)}><Close /></button></div>
          <nav aria-label="Mobile navigation">{[...nav, ["/catering", hi ? "कैटरिंग" : "Catering"], ...(isAuthenticated ? accountLinks : [["/login", t("header.signIn")], ["/orders", t("header.myOrders")]])].map(([href,title]) => <Link href={href} key={href} aria-current={path === href ? "page" : undefined} onClick={() => setDrawer(false)}>{title}<span aria-hidden="true">↗</span></Link>)}</nav>
          <button type="button" className="sw-outline" onClick={toggle}>{hi ? "रंग थीम बदलें" : "Switch color theme"}</button>
          {isAuthenticated && <button type="button" className="sw-outline" onClick={() => { setDrawer(false); void logout(); }}>{t("header.signOut")}</button>}
        </div>
      </Drawer>
    </div>
  </header>;
}
