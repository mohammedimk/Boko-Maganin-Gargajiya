import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { LANG_COOKIE, siteDefaults } from "@/config/site";
import { isLang } from "@/lib/i18n";
import RegisterSW from "@/components/RegisterSW";

const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(base),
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
