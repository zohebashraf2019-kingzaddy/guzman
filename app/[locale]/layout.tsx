import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "../globals.css";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer, MobileBar } from "@/components/Chrome";
import { AddedToast } from "@/components/Shop";
import { isLocale, LOCALES } from "@/lib/i18n";
import { localBusinessJsonLd, pageMeta } from "@/lib/seo";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { ...pageMeta(isLocale(locale) ? locale : "en", ""), icons: { icon: "/icon.png", apple: "/apple-icon.png" } };
}

export const viewport: Viewport = { themeColor: "#100E0A", width: "device-width", initialScale: 1 };

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale === "es" ? "es-US" : "en-US"}>
      <body className="min-h-screen pb-[64px] md:pb-0">
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
        <MobileBar />
        <AddedToast />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd(locale)) }} />
      </body>
    </html>
  );
}
