"use client";

import { ThemeProvider, CssBaseline } from "@mui/material";
import { SpeedInsights } from "@vercel/speed-insights/next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BottomNav from "@/components/BottomNav";
import CookieConsent from "@/components/CookieConsent";
import LiveChatWidget from "@/components/LiveChatWidget";
import AIChatWidget from "@/components/AIChatWidget";
import PromoBanner from "@/components/PromoBanner";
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
                        {!isAdmin && pathname !== "/" && <PromoBanner />}
                        {!isAdmin && <CookieConsent />}
                        <div style={{ paddingBottom: 70 }}>{children}</div>
                        {!isAdmin && <Footer />}
                        {!isAdmin && <BottomNav />}
                        {!isAdmin && <LiveChatWidget />}
                        {!isAdmin && <AIChatWidget />}
                        {!isAdmin && <PWAInstallPrompt />}
                        <SpeedInsights />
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
