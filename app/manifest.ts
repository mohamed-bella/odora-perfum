import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ODORA Admin & Boutique",
    short_name: "ODORA Admin",
    description: "ODORA Luxury Fragrance Dashboard & Store Control Panel",
    start_url: "/admin",
    display: "standalone",
    background_color: "#f3f4f6",
    theme_color: "#111827",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
