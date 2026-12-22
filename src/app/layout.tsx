import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { LANG_COOKIE, siteDefaults } from "@/config/site";
import { isLang } from "@/lib/i18n";
import RegisterSW from "@/components/RegisterSW";


/** Never crash the build on a badly typed NEXT_PUBLIC_SITE_URL (e.g. missing https://). */
function safeBase(): URL {
  const raw = (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/^["']|["']$/g, "");
  for (const candidate of [raw, raw ? `https://${raw}` : ""]) {
    try {
      if (candidate) return new URL(candidate);
    } catch {
      /* try next */
    }
  }
  return new URL("http://localhost:3000");
}


export const metadata: Metadata = {
  metadataBase: safeBase(),
  title: { default: siteDefaults.siteName, template: `%s | ${siteDefaults.siteName}` },
  description: "Catalogue and WhatsApp enquiry channel for traditional products listed by their Hausa names. Not medical advice.",
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
  openGraph: {
    type: "website",
    siteName: siteDefaults.siteName,
    title: siteDefaults.siteName,
    description: "Find traditional products by their Hausa names and enquire on WhatsApp.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 800, alt: "Boko Traditional Medicine logo" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#124d1a", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = (await cookies()).get(LANG_COOKIE)?.value;
  const lang = isLang(c) ? c : siteDefaults.defaultLanguage;
  return (
    <html lang={lang}>
      <body>
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
