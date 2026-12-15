// Live stock and today's status: rendered per request.
export const dynamic = "force-dynamic";

import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Banknote, Clock, CreditCard, Heart, Info, MapPin, Navigation, ShoppingBag, Smartphone, Star } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { DropStatus } from "@prisma/client";
import { Link } from "@/i18n/routing";
import { BottomNav } from "@/components/customer/bottom-nav";
import { bagsLeft, getCurrentRate, getDrop } from "@/lib/catalog";
import { readFeatures } from "@/lib/features";
import { formatPrice, formatUsd, formatVes } from "@/lib/money";
import { formatCaracas } from "@/lib/time";
import { cn } from "@/lib/utils";

export default async function BagPage({ params }: { params: Promise<{ locale: string; dropId: string }> }) {
  const { locale, dropId } = await params;
  setRequestLocale(locale);
  const [drop, rate] = await Promise.all([getDrop(dropId), getCurrentRate()]);
  if (!drop) notFound();

  const t = await getTranslations("Bag");
  const te = await getTranslations("Explore");
  const store = drop.store;
  const features = readFeatures(store.merchant.features);

  const left = bagsLeft(drop);
  const closed = drop.status === DropStatus.CLOSED;
  const soldOut = drop.status === DropStatus.SOLD_OUT || left === 0;
  const start = formatCaracas(drop.pickupStartAt, "HH:mm");
  const end = formatCaracas(drop.pickupEndAt, "HH:mm");
  const savings = Math.round((1 - drop.priceUsd.toNumber() / drop.estimatedValueUsd.toNumber()) * 100);
  const payments = [
    { key: "pagoMovil", icon: Smartphone, on: true },
    { key: "zelle", icon: CreditCard, on: features.zelle },
    { key: "usdCash", icon: Banknote, on: store.acceptsUsdCash },
  ] as const;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${store.lat},${store.lng}`;

  return (
    <div className="min-h-dvh bg-fog/50 pb-44 md:pb-16">
      <div className="mx-auto max-w-5xl md:grid md:grid-cols-[1.1fr_0.9fr] md:gap-8 md:px-6 md:pt-8">
        {/* ── photo with back / favourite ── */}
        <div className="relative aspect-[4/3] overflow-hidden bg-fog md:sticky md:top-8 md:aspect-square md:self-start md:rounded-[2rem]">
          {(drop.photoUrl ?? store.photoUrl) && (
            <Image src={(drop.photoUrl ?? store.photoUrl)!} alt={drop.title} fill priority sizes="(min-width: 768px) 560px, 100vw" className="object-cover" />
          )}
          <Link
            href="/explorar"
            aria-label={t("back")}
            className="absolute left-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/95 shadow-md transition-transform hover:scale-105"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <span aria-label={t("favorite")} role="img" className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/95 text-brand shadow-md">
            <Heart className="h-5 w-5" />
          </span>
          <span
            className={cn(
              "absolute bottom-8 right-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white md:bottom-4",
              closed || soldOut ? "bg-brand-ink" : "bg-brand",
            )}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
            {closed ? t("closed") : soldOut ? t("soldOut") : te("left", { count: left })}
          </span>
        </div>

        {/* ── details sheet ── */}
        <div className="relative -mt-5 rounded-t-[1.75rem] bg-white px-5 pb-6 pt-6 md:mt-0 md:rounded-[2rem] md:p-8">
          <h1 className="font-display text-2xl font-bold leading-tight sm:text-3xl">{store.name}</h1>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-brand-ink/60">
            {store.ratingCount > 0 ? (
              <>
                <Star className="h-4 w-4 fill-cambur text-cambur" />
                <span className="font-bold text-brand-ink">{store.ratingAvg.toFixed(1).replace(".", ",")}</span>({store.ratingCount})
              </>
            ) : (
              <span className="rounded-full bg-lavender/40 px-2 py-0.5 text-xs font-bold text-brand-ink">{t("new")}</span>
            )}
          </p>
          <p className="mt-3 inline-flex items-start gap-1.5 rounded-xl bg-fog px-3 py-2 text-xs font-medium">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
            {store.zone.name} · {store.address}
          </p>

          <section className="mt-5 rounded-2xl border border-brand-ink/10 p-4">
            <p className="flex items-center gap-2 font-bold">
              <ShoppingBag className="h-4 w-4 text-brand" />
              {t("surprise")} · {drop.title}
            </p>
            {drop.description && <p className="mt-1.5 text-sm leading-relaxed text-brand-ink/65">{drop.description}</p>}
            <p className="mt-2 text-sm font-semibold">
              {t("value", { value: formatUsd(drop.estimatedValueUsd) })}
              <span className="ml-2 rounded-full bg-brand/10 px-2 py-0.5 text-xs font-bold text-brand">{t("savings", { percent: savings })}</span>
            </p>
            {drop.dietaryTags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {drop.dietaryTags.map((tag) => (
                  <span key={tag} className="rounded-full bg-lavender/30 px-2.5 py-1 text-xs font-semibold">
                    {t(`dietary.${tag}`)}
                  </span>
                ))}
              </div>
            )}
          </section>

          <section className={cn("mt-3 flex items-center gap-2.5 rounded-2xl border p-4 text-sm font-semibold", closed ? "border-brand-ink/10 text-brand-ink/50" : "border-brand/30 bg-brand/5")}>
            <Clock className={cn("h-4 w-4", !closed && "text-brand")} />
            {closed ? t("pickupClosed") : t("pickupToday", { start, end })}
          </section>

          <section className="mt-3 rounded-2xl border border-brand-ink/10 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-ink/45">{t("payTitle")}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {payments
                .filter((p) => p.on)
                .map(({ key, icon: Icon }) => (
                  <span key={key} className="inline-flex items-center gap-1.5 rounded-full bg-fog px-3 py-1.5 text-xs font-semibold">
                    <Icon className="h-3.5 w-3.5" /> {t(key)}
                  </span>
                ))}
            </div>
          </section>

          {(store.pickupInstructions || drop.allergenNote) && (
            <section className="mt-3 space-y-2 rounded-2xl border border-brand-ink/10 p-4 text-sm">
              {store.pickupInstructions && (
                <p>
                  <span className="font-bold">{t("atStore")}: </span>
                  <span className="text-brand-ink/65">{store.pickupInstructions}</span>
                </p>
              )}
              {drop.allergenNote && (
                <p className="flex items-start gap-1.5">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-ink/50" />
                  <span>
                    <span className="font-bold">{t("allergens")}: </span>
                    <span className="text-brand-ink/65">{drop.allergenNote}</span>
                  </span>
                </p>
              )}
            </section>
          )}

          <a href={mapsUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline">
            <Navigation className="h-4 w-4" /> {t("directions")}
          </a>

          {/* desktop: price + reserve inline */}
          <div className="mt-6 hidden md:block">
            <ReserveBar
              price={formatPrice(drop.priceUsd, rate?.usdToVes)}
              value={formatUsd(drop.estimatedValueUsd)}
              label={closed ? t("closed") : soldOut ? t("soldOut") : t("reserve")}
              note={closed || soldOut ? null : t("reserveSoon")}
              rateNote={rate ? t("rate", { rate: formatVes(rate.usdToVes) }) : null}
            />
          </div>
        </div>
      </div>

      {/* phones: price + reserve pinned above the tab bar */}
      <div className="fixed inset-x-0 bottom-16 z-20 border-t border-brand-ink/10 bg-white px-4 py-3 md:hidden">
        <ReserveBar
          price={formatPrice(drop.priceUsd, rate?.usdToVes)}
          value={formatUsd(drop.estimatedValueUsd)}
          label={closed ? t("closed") : soldOut ? t("soldOut") : t("reserve")}
          note={closed || soldOut ? null : t("reserveSoon")}
          rateNote={null}
        />
      </div>
      <BottomNav />
    </div>
  );
}

/**
 * Price line and the reserve button. Reserving arrives with the customer flow (phase 4), so the
 * button is shown but disabled, with a note saying so.
 */
function ReserveBar({ price, value, label, note, rateNote }: { price: string; value: string; label: string; note: string | null; rateNote: string | null }) {
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <p className="font-display text-xl font-bold">{price}</p>
        <p className="text-sm text-brand-ink/40 line-through">{value}</p>
      </div>
      {rateNote && <p className="mt-0.5 text-[11px] text-brand-ink/45">{rateNote}</p>}
      <button
        type="button"
        disabled
        className="mt-2.5 h-12 w-full rounded-full bg-brand text-[15px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {label}
      </button>
      {note && <p className="mt-1.5 text-center text-[11px] text-brand-ink/50">{note}</p>}
    </div>
  );
}
