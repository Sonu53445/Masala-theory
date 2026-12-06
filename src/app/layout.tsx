import type { Metadata, Viewport } from "next";
import { Outfit, Ultra } from "next/font/google";
import "./globals.css";
import { SITE_CONFIG } from "@/data/site";
import { CartProvider } from "@/context/CartContext";
import PwaRegister from "@/components/PwaRegister";
import SmoothScrollProvider from "@/components/SmoothScrollProvider";

const ultra = Ultra({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-ultra",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-outfit",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#2B1710",
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),
  title: `${SITE_CONFIG.name} — ${SITE_CONFIG.subtitle}`,
  description: SITE_CONFIG.description,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: SITE_CONFIG.name,
  },
  openGraph: {
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.subtitle}`,
    description: SITE_CONFIG.description,
    type: "website",
    images: [
      {
        url: "/og-image.webp",
        width: 1200,
        height: 630,
        alt: `${SITE_CONFIG.name} — Modern Indian Cuisine`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} — ${SITE_CONFIG.subtitle}`,
    description: SITE_CONFIG.description,
    images: ["/og-image.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const hasRealAddress = !SITE_CONFIG.cityAndAddress.startsWith("[");
  const hasRealPhone = !SITE_CONFIG.phoneDisplay.startsWith("[");

  const restaurantSchema = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    servesCuisine: "Indian",
    priceRange: "₹₹",
    openingHours: SITE_CONFIG.hours,
    image: "/og-image.webp",
    ...(hasRealAddress ? { address: SITE_CONFIG.cityAndAddress } : {}),
    ...(hasRealPhone ? { telephone: SITE_CONFIG.phoneDisplay } : {}),
  };

  return (
    <html lang="en" className={`${ultra.variable} ${outfit.variable}`}>
      <body className="bg-cream text-espresso antialiased selection:bg-terracotta selection:text-cream">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantSchema) }}
        />
        <CartProvider>
          <PwaRegister />
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </CartProvider>
      </body>
    </html>
  );
}
