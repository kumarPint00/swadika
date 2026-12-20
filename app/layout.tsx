import type { Metadata, Viewport } from "next";
import AppProviders from "@/components/AppProviders";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://swadikadelights.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Swadika Delights", template: "%s | Swadika Delights" },
  description:
    "Authentic home-cooked Bihari and North Indian meals delivered across supported Ghaziabad and Noida pincodes.",
  applicationName: "Swadika Delights",
  ...(process.env.VERCEL_ENV === "preview" ? { robots: { index: false, follow: false } } : {}),
  keywords: ["cloud kitchen", "Bihari food", "Ghaziabad food delivery", "home-cooked meals"],
  alternates: { canonical: "/" },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    url: siteUrl,
    title: "Swadika Delights",
    description: "Authentic home-cooked food, prepared fresh and delivered with care.",
    images: ["/littichhokhameal.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Swadika Delights",
    description: "Authentic home-cooked food, prepared fresh and delivered with care.",
    images: ["/littichhokhameal.png"],
  },
  icons: { icon: "/swadikalogo.png", apple: "/swadikalogo.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#24483A",
};

const restaurantSchema = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Swadika Delights",
  url: siteUrl,
  image: `${siteUrl}/littichhokhameal.png`,
  telephone: "+919958382202",
  priceRange: "₹200-₹600",
  servesCuisine: ["Bihari", "North Indian", "Indian"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "A-64 Himalaya Enclave, Khora Colony",
    addressLocality: "Ghaziabad",
    addressRegion: "UP",
    postalCode: "201309",
    addressCountry: "IN",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantSchema) }}
        />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
