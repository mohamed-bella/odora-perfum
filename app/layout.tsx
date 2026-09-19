import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ODORA — Haute Parfumerie",
    template: "%s — ODORA",
  },
  description: "Parfums d'exception, composés au Maroc et conçus pour laisser un sillage inoubliable.",
  applicationName: "ODORA",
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
        {children}
      </body>
    </html>
  );
}
