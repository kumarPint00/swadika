"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeOutlined, RestaurantMenu, ReceiptLongOutlined, ShoppingBagOutlined } from "@mui/icons-material";
import { useCart } from "@/context/CartContext";
import { useLocale } from "@/context/LocaleContext";

export default function BottomNav() {
  const path = usePathname();
  const { cart } = useCart();
  const { locale } = useLocale();
  const hi = locale === "hi";
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  const links = [
    { href: "/", name: hi ? "होम" : "Home", icon: HomeOutlined },
    { href: "/menu", name: hi ? "मेन्यू" : "Menu", icon: RestaurantMenu },
    { href: "/orders", name: hi ? "ऑर्डर" : "Orders", icon: ReceiptLongOutlined },
    { href: "/cart", name: hi ? "कार्ट" : "Cart", icon: ShoppingBagOutlined },
  ];
  return <nav className="sw-bottom" aria-label={hi ? "त्वरित नेविगेशन" : "Quick navigation"}>{links.map(({href,name,icon:Icon}) =>
    <Link href={href} key={href} aria-current={path === href ? "page" : undefined}><span className="sw-bottom-icon"><Icon fontSize="small" />{href === "/cart" && count > 0 && <b>{count}</b>}</span>{name}</Link>)}</nav>;
}
