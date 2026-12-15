import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { requireMerchant } from "@/lib/auth";
import { merchantNav } from "@/config/nav";

export type ComingSoonSection = "payments" | "orders" | "bags" | "stores" | "earnings" | "team" | "settings";

/**
 * Placeholder for merchant console sections that aren't built yet.
 * Honours the same role rules as the sidebar, so a direct URL can't reveal more than the nav does.
 */
export async function MerchantComingSoon({ org, section }: { org: string; section: ComingSoonSection }) {
  const ctx = await requireMerchant(org);
  const item = merchantNav.flatMap((g) => g.items).find((i) => i.key === section);
  if (!item || (item.roles && !item.roles.includes(ctx.role))) notFound();

  const t = await getTranslations("ComingSoon");
  const tNav = await getTranslations("Nav");
  const Icon = item.icon;
  const features = [1, 2, 3].map((n) => t(`${section}.f${n}`));

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center py-10 text-center sm:py-16">
      <div className="relative">
        <div className="absolute -inset-3 rounded-[2rem] bg-lavender/40 blur-sm" aria-hidden />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-[1.75rem] bg-brand text-white shadow-lg shadow-brand/30">
          <Icon className="h-9 w-9" strokeWidth={2.2} />
        </div>
      </div>

      <span className="mt-8 rounded-full bg-brand-ink px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-white">{t("badge")}</span>
      <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">{tNav(section)}</h1>
      <p className="mt-3 text-balance text-muted-foreground">{t(`${section}.desc`)}</p>

      <ul className="mt-8 w-full space-y-2.5 rounded-3xl border bg-card p-5 text-left sm:p-6">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-3 text-sm">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
            {f}
          </li>
        ))}
      </ul>

      <Link
        href={`/m/${ctx.merchant.slug}`}
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand/90"
      >
        <ArrowLeft className="h-4 w-4" /> {t("back")}
      </Link>
    </div>
  );
}
