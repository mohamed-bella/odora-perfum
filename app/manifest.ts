import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ODORA Administration & Boutique",
    short_name: "ODORA Admin",
    description: "ODORA Haute Parfumerie · Tableau de bord et gestion de boutique",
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
