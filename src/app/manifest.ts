import type { MetadataRoute } from "next";
import { siteDefaults } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteDefaults.siteName,
    short_name: siteDefaults.siteName.slice(0, 12),
    description: "Catalogue and WhatsApp enquiry channel for traditional products listed by their Hausa names. Not medical advice.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#fdfaf3",
    theme_color: "#124d1a",
    lang: siteDefaults.defaultLanguage,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
