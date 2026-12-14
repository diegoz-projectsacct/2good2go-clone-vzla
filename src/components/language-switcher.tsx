"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/routing";
import { routing, type Locale } from "@/i18n/routing";

const LABEL: Record<Locale, string> = { es: "ES", en: "EN" };

export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations("Common");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, start] = useTransition();

  return (
    <select
      aria-label={t("language")}
      className={className ?? "rounded-md border bg-background px-1.5 py-1 text-xs"}
      value={locale}
      disabled={pending}
      onChange={(e) => {
        const qs = searchParams.toString();
        start(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { locale: e.target.value as Locale }));
      }}
    >
      {routing.locales.map((l) => (
        <option key={l} value={l}>
          {LABEL[l]}
        </option>
      ))}
    </select>
  );
}
