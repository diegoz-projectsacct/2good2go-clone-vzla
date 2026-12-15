// Reads today's drops and who's signed in: always rendered per request.
export const dynamic = "force-dynamic";

import type { ReactNode } from "react";
import { Bell, Info, MapPin, SearchX, Store } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DropStatus } from "@prisma/client";
import { Link } from "@/i18n/routing";
import { BrandLogo } from "@/components/brand-logo";
import { LanguageSwitcher } from "@/components/language-switcher";
import { LiveSearch } from "@/components/shell/live-search";
import { UrlSelect } from "@/components/shell/url-select";
import { BottomNav } from "@/components/customer/bottom-nav";
import { DropCard, type DropCardData } from "@/components/customer/drop-card";
import { BROWSE_CATEGORIES, bagsLeft, getCurrentRate, getTodayDrops, getZones, parseCategory, type CatalogDrop } from "@/lib/catalog";
import { getDbUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice, formatUsd } from "@/lib/money";
import { formatCaracas } from "@/lib/time";
import { cn } from "@/lib/utils";

type SearchParams = { zona?: string; cat?: string; q?: string };

export default async function ExplorePage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<SearchParams> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const t = await getTranslations("Explore");

  const category = parseCategory(sp.cat);
  const [zones, { open, closed }, rate, user] = await Promise.all([
    getZones(),
    getTodayDrops({ zone: sp.zona, category, q: sp.q }),
    getCurrentRate(),
    getDbUser(),
  ]);
  const membership = user
    ? await db.membership.findFirst({ where: { userId: user.id }, select: { merchant: { select: { slug: true } } }, orderBy: { createdAt: "asc" } })
    : null;

  const toCard = (d: CatalogDrop): DropCardData => {
    const left = bagsLeft(d);
    const isClosed = d.status === DropStatus.CLOSED;
    const soldOut = d.status === DropStatus.SOLD_OUT || left === 0;
    return {
      id: d.id,
      photoUrl: d.photoUrl ?? d.store.photoUrl,
      storeName: d.store.name,
      title: d.title,
      zoneName: d.store.zone.name,
      pickupLabel: t("pickup", { start: formatCaracas(d.pickupStartAt, "HH:mm"), end: formatCaracas(d.pickupEndAt, "HH:mm") }),
      price: formatPrice(d.priceUsd, rate?.usdToVes),
      value: formatUsd(d.estimatedValueUsd),
      badge: isClosed ? t("closed") : soldOut ? t("soldOut") : t("left", { count: left }),
      rating: d.store.ratingCount > 0 ? d.store.ratingAvg.toFixed(1).replace(".", ",") : null,
      newLabel: t("new"),
      muted: isClosed || soldOut,
    };
  };

  const hasFilters = Boolean(sp.zona || sp.cat || sp.q);
  const hasDemo = [...open, ...closed].some((d) => d.store.merchant.isDemo);

  /** /explorar?… with one param changed (others kept). */
  const hrefWith = (key: keyof SearchParams, value?: string) => {
    const next = new URLSearchParams(Object.entries(sp).filter(([, v]) => typeof v === "string" && v) as [string, string][]);
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    return qs ? `/explorar?${qs}` : "/explorar";
  };

  return (
    <div className="min-h-dvh bg-fog/50 pb-24 md:pb-12">
      {/* ── app header: brand + location, actions, search, category chips ── */}
      <header className="sticky top-0 z-20 border-b border-brand-ink/5 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 pt-3 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <Link href="/" aria-label="Sobrify">
                <BrandLogo className="text-[13px]" markClassName="h-6" />
              </Link>
              <div className="mt-0.5 flex items-center gap-1 pl-0.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-brand" />
                <UrlSelect
                  param="zona"
                  placeholder={t("allCaracas")}
                  options={zones.map((z) => ({ value: z.slug, label: `${z.name}, ${t("city")}` }))}
                  className="h-auto w-auto cursor-pointer border-0 bg-transparent p-0 pr-1 text-xs font-semibold text-brand-ink/70 focus-visible:ring-0 focus-visible:ring-offset-0 sm:text-xs"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              {membership && (
                <Link
                  href={`/m/${membership.merchant.slug}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-ink px-3 text-xs font-bold text-white hover:bg-brand-ink/85"
                >
                  <Store className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t("myBusiness")}</span>
                </Link>
              )}
              <LanguageSwitcher className="hidden rounded-full bg-fog px-2 py-1.5 text-xs font-bold focus:outline-none sm:block" />
              <span className="grid h-9 w-9 place-items-center rounded-full bg-fog text-brand-ink/60" aria-label={t("notifications")} role="img">
                <Bell className="h-4 w-4" />
              </span>
              {user ? (
                <UserButton />
              ) : (
                <Link href="/sign-in" className="text-sm font-bold text-brand hover:underline">
                  {/* reuse the landing nav label */}
                  <SignInLabel />
                </Link>
              )}
            </div>
          </div>

          <LiveSearch placeholder={t("search")} className="mt-3 [&_input]:h-11 [&_input]:rounded-2xl [&_input]:border-0 [&_input]:bg-fog" />

          <nav aria-label={t("zoneLabel")} className="-mx-4 flex gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] sm:mx-0 sm:px-0">
            <Chip href={hrefWith("cat")} active={!category}>
              {t("catAll")}
            </Chip>
            {BROWSE_CATEGORIES.map((c) => (
              <Chip key={c} href={hrefWith("cat", c)} active={category === c}>
                {t(`cat.${c}`)}
              </Chip>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-5 sm:px-6">
        <h1 className="sr-only">{t("title")}</h1>
        {hasDemo && (
          <p className="mb-5 flex items-start gap-2 rounded-2xl bg-lavender/25 px-4 py-3 text-xs font-medium text-brand-ink/75">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            {t("demoNote")}
          </p>
        )}

        {open.length === 0 && closed.length === 0 ? (
          <div className="flex flex-col items-center rounded-3xl bg-white px-6 py-14 text-center">
            <SearchX className="h-10 w-10 text-brand-ink/25" />
            <p className="mt-3 font-display text-lg font-bold">{t("empty")}</p>
            <p className="mt-1 text-sm text-brand-ink/55">{t("emptyHint")}</p>
            {hasFilters && (
              <Link href="/explorar" className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand/90">
                {t("clearFilters")}
              </Link>
            )}
          </div>
        ) : (
          <>
            {open.length > 0 && (
              <section>
                <SectionTitle title={t("openTitle")} count={t("count", { count: open.length })} />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {open.map((d) => (
                    <DropCard key={d.id} d={toCard(d)} />
                  ))}
                </div>
              </section>
            )}
            {closed.length > 0 && (
              <section className={cn(open.length > 0 && "mt-10")}>
                <SectionTitle title={t("closedTitle")} count={t("count", { count: closed.length })} />
                <p className="-mt-2 mb-4 text-sm text-brand-ink/55">{t("closedHint")}</p>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {closed.map((d) => (
                    <DropCard key={d.id} d={toCard(d)} />
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

async function SignInLabel() {
  const t = await getTranslations("Landing.nav");
  return <>{t("signIn")}</>;
}

function Chip({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
        active ? "bg-brand text-white" : "bg-white text-brand-ink ring-1 ring-brand-ink/10 hover:ring-brand-ink/30",
      )}
    >
      {children}
    </Link>
  );
}

function SectionTitle({ title, count }: { title: string; count: string }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-3">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      <span className="text-sm font-semibold text-brand-ink/45">{count}</span>
    </div>
  );
}
