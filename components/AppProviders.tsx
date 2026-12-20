"use client";

import { ThemeProvider, CssBaseline } from "@mui/material";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import CookieConsent from "@/components/CookieConsent";
import LiveChatWidget from "@/components/LiveChatWidget";
import AIChatWidget from "@/components/AIChatWidget";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";
import PWARegister from "@/components/PWARegister";
import { CartProvider } from "@/context/CartContext";
import { ColorModeProvider } from "@/context/ColorModeContent";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import { AddressProvider } from "@/context/AddressContext";
import { ReviewProvider } from "@/context/ReviewContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { LocaleProvider } from "@/context/LocaleContext";
import theme from "@/mui/theme";
import { usePathname } from "next/navigation";

export default function AppProviders({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ToastProvider>
        <LocaleProvider>
          <AuthProvider>
            <CartProvider>
              <AddressProvider>
                  <ReviewProvider>
                    <FavoritesProvider>
                      <ColorModeProvider>
                        <PWARegister />
                        {!isAdmin && <Header />}
                        <div className={isAdmin ? undefined : "sw-page"} id="site-content">{children}</div>
                        {!isAdmin && <Footer />}
                        {!isAdmin && <BottomNav />}
                        {!isAdmin && <LiveChatWidget />}
                        {!isAdmin && <AIChatWidget />}
                        {!isAdmin && process.env.NEXT_PUBLIC_VERCEL_ENV !== "preview" && <PWAInstallPrompt />}
                        {!isAdmin && <CookieConsent />}
                      </ColorModeProvider>
                    </FavoritesProvider>
                  </ReviewProvider>
              </AddressProvider>
            </CartProvider>
          </AuthProvider>
        </LocaleProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
