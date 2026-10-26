import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { JsonLd } from "@/components/seo/json-ld";
import { ODORA_PHONE_DISPLAY } from "@/lib/constants";
import { coreKeywords, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Parfum Maroc : parfums originaux au meilleur prix | ODORA",
    template: "%s — ODORA",
  },
  description: "Achetez votre parfum original au Maroc : parfums femme, homme et mixtes, prix justes, paiement à la livraison et expédition rapide partout au Maroc.",
  keywords: coreKeywords,
  applicationName: "ODORA",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_MA",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "ODORA Parfums Maroc",
    description: "Parfums originaux au Maroc, prix justes et livraison rapide.",
    images: [{ url: "/icons/icon-512.png", width: 512, height: 512, alt: "ODORA Parfums Maroc" }],
  },
  twitter: { card: "summary_large_image", title: "ODORA Parfums Maroc", description: "Parfums originaux au Maroc, prix justes et livraison rapide.", images: ["/icons/icon-512.png"] },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ODORA Admin",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#111827",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={plusJakartaSans.variable} suppressHydrationWarning>
      <body className={`${plusJakartaSans.className} font-sans antialiased`} suppressHydrationWarning>
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              name: SITE_NAME,
              alternateName: "ODORA",
              url: SITE_URL,
              inLanguage: "fr-MA",
            },
            {
              "@context": "https://schema.org",
              "@type": "OnlineStore",
              "@id": `${SITE_URL}/#store`,
              name: SITE_NAME,
              url: SITE_URL,
              logo: `${SITE_URL}/icons/icon-512.png`,
              email: "contact@parfumodora.com",
              telephone: ODORA_PHONE_DISPLAY,
              areaServed: { "@type": "Country", name: "Morocco" },
              currenciesAccepted: "MAD",
              paymentAccepted: "Cash on delivery",
              contactPoint: { "@type": "ContactPoint", telephone: ODORA_PHONE_DISPLAY, contactType: "customer service", availableLanguage: ["fr", "ar"] },
            },
          ]}
        />
        {children}
      </body>
    </html>
  );
}
