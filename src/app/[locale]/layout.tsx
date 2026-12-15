import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Manrope, Quicksand } from "next/font/google";
import { notFound } from "next/navigation";
import { ClerkProvider } from "@clerk/nextjs";
import { esES, enUS } from "@clerk/localizations";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { Toaster } from "@/components/ui/sonner";
import { isLocale, routing } from "@/i18n/routing";
import { siteConfig } from "@/config/site";
import { TZ } from "@/lib/time";
import "@/styles/globals.css";

const sans = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-sans" });
// Headings and wordmark: the rounded sans from the Sobrify style guide
const display = Quicksand({ subsets: ["latin"], display: "swap", variable: "--font-display" });

export const metadata: Metadata = {
  title: { default: siteConfig.name, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FF6200",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} className={`${sans.variable} ${display.variable}`}>
      <body className="min-h-dvh font-sans">
        {/* Clerk Core 3: the provider lives inside <body> */}
        <ClerkProvider
          localization={locale === "es" ? esES : enUS}
          appearance={{ variables: { colorPrimary: "#FF6200", colorForeground: "#1E1E1E", borderRadius: "1rem" } }}
          afterSignOutUrl={`/${locale}`}
        >
          <NextIntlClientProvider locale={locale} messages={messages} timeZone={TZ}>
            {children}
            <Toaster />
          </NextIntlClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
