import { ArrowRight, Store } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/language-switcher";
import { siteConfig } from "@/config/site";

// Placeholder landing (the real one is polished in phase 8).
export default async function LandingPage({ params }: { params: { locale: string } }) {
  setRequestLocale(params.locale);
  const t = await getTranslations("Landing");

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col px-5 py-6">
      <header className="flex items-center justify-between">
        <span className="text-lg font-extrabold text-brand">{siteConfig.name}</span>
        <LanguageSwitcher />
      </header>

      <section className="flex flex-1 flex-col justify-center py-12">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-brand-ink sm:text-4xl">{t("title")}</h1>
        <p className="mt-4 text-base text-muted-foreground">{t("subtitle")}</p>
        <Button asChild size="lg" className="mt-8 w-full sm:w-auto">
          <Link href="/explorar">
            {t("cta")} <ArrowRight />
          </Link>
        </Button>
        <p className="mt-3 text-xs text-muted-foreground">{t("zones")}</p>
      </section>

      <Link href="/onboarding/merchant" className="flex items-center justify-center gap-2 rounded-xl border bg-card p-4 text-sm font-semibold hover:bg-muted">
        <Store className="h-4 w-4 text-brand" />
        {t("merchantCta")}
      </Link>
    </main>
  );
}
