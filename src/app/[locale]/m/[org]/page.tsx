import Image from "next/image";
import { ArrowUpRight, CheckCircle2, ClipboardList, CreditCard, Package, QrCode, ShoppingBag, Wallet } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { DropStatus, OrderStatus } from "@prisma/client";
import { Link } from "@/i18n/routing";
import { requireMerchant } from "@/lib/auth";
import { bagsLeft } from "@/lib/catalog";
import { db } from "@/lib/db";
import { formatUsd } from "@/lib/money";
import { caracasDateKey, formatCaracas } from "@/lib/time";
import { EmptyState, KpiCard, PageHeader, Panel } from "@/components/shell/primitives";
import { cn } from "@/lib/utils";

const STATUS_TONE: Record<DropStatus, string> = {
  LIVE: "bg-brand/10 text-brand",
  SCHEDULED: "bg-lavender/40 text-brand-ink",
  SOLD_OUT: "bg-brand-ink text-white",
  CLOSED: "bg-fog text-brand-ink/60",
  CANCELLED: "bg-red-50 text-red-700",
};

/** "Hoy": what's on sale today, what needs checking, who's coming to pick up. */
export default async function MerchantTodayPage({ params }: { params: Promise<{ org: string }> }) {
  const ctx = await requireMerchant((await params).org);
  const t = await getTranslations("MerchantToday");
  const today = caracasDateKey();
  const merchantId = ctx.merchant.id;

  const [drops, pendingPayments, upcoming, collectedToday] = await Promise.all([
    db.bagDrop.findMany({
      where: { date: new Date(`${today}T00:00:00Z`), store: { merchantId } },
      include: { store: { select: { name: true } } },
      orderBy: { pickupStartAt: "asc" },
    }),
    db.order.count({ where: { merchantId, status: OrderStatus.PAYMENT_SUBMITTED } }),
    db.order.findMany({
      where: { merchantId, status: { in: [OrderStatus.PAID, OrderStatus.RESERVED] }, drop: { date: new Date(`${today}T00:00:00Z`) } },
      include: { customer: { select: { name: true } }, drop: { select: { title: true, pickupStartAt: true, pickupEndAt: true } } },
      orderBy: { drop: { pickupStartAt: "asc" } },
      take: 5,
    }),
    db.order.aggregate({
      where: { merchantId, status: OrderStatus.COLLECTED, collectedAt: { gte: new Date(`${today}T04:00:00Z`) } },
      _sum: { totalUsd: true },
    }),
  ]);

  const totals = drops.reduce(
    (acc, d) => ({ qty: acc.qty + d.quantity, reserved: acc.reserved + d.reservedCount, sold: acc.sold + d.soldCount }),
    { qty: 0, reserved: 0, sold: 0 },
  );
  const multiStore = new Set(drops.map((d) => d.store.name)).size > 1;

  return (
    <>
      <PageHeader
        title={t("greeting", { name: ctx.user.name ?? ctx.user.email.split("@")[0] })}
        description={`${ctx.merchant.tradeName} · ${formatCaracas(new Date(), "dd/MM/yyyy")}`}
      />

      {ctx.merchant.isDemo && (
        <p className="mb-5 rounded-xl bg-lavender/30 px-4 py-2.5 text-sm font-medium text-brand-ink/80">{t("demoBanner")}</p>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard icon={Package} label={t("kpiBags")} value={totals.qty} />
        <KpiCard icon={ShoppingBag} label={t("kpiReserved")} value={totals.reserved} />
        <KpiCard icon={Wallet} label={t("kpiRevenue")} value={formatUsd(collectedToday._sum.totalUsd ?? 0)} hint={`${totals.sold} ${t("kpiSold").toLowerCase()}`} />
        <KpiCard icon={CreditCard} label={t("kpiPayments")} value={pendingPayments} warn={pendingPayments > 0} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Panel title={t("dropsTitle")} icon={Package} bodyClassName="p-0 sm:p-0">
          {drops.length === 0 ? (
            <div className="p-5">
              <EmptyState icon={Package} title={t("noDrops")} />
            </div>
          ) : (
            <ul className="divide-y">
              {drops.map((d) => {
                const left = bagsLeft(d);
                const pct = (n: number) => `${(n / Math.max(1, d.quantity)) * 100}%`;
                return (
                  <li key={d.id} className="flex gap-4 p-4 sm:p-5">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-fog sm:h-20 sm:w-20">
                      {d.photoUrl && <Image src={d.photoUrl} alt="" fill sizes="80px" className="object-cover" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-display text-base font-bold leading-tight">
                          {d.title}
                          {multiStore && <span className="ml-1.5 text-xs font-medium text-muted-foreground">· {d.store.name}</span>}
                        </p>
                        <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold", STATUS_TONE[d.status])}>{t(`status.${d.status}`)}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatCaracas(d.pickupStartAt, "HH:mm")} – {formatCaracas(d.pickupEndAt, "HH:mm")} · {formatUsd(d.priceUsd)}
                      </p>
                      {/* sold | reserved | free */}
                      <div className="mt-2.5 flex h-2 overflow-hidden rounded-full bg-fog" aria-hidden>
                        <span className="bg-brand-ink" style={{ width: pct(d.soldCount) }} />
                        <span className="bg-brand" style={{ width: pct(d.reservedCount) }} />
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-muted-foreground">{t("progress", { sold: d.soldCount, reserved: d.reservedCount, left })}</p>
                        <Link href={`/bolsa/${d.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline">
                          {t("viewPublic")} <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <div className="flex flex-col gap-6">
          <Panel title={t("validateTitle")} icon={QrCode}>
            <p className="text-sm text-muted-foreground">{t("validateHint")}</p>
            <div className="mt-3 flex gap-2">
              <input
                disabled
                placeholder={t("codePlaceholder")}
                aria-label={t("codePlaceholder")}
                className="h-11 min-w-0 flex-1 rounded-xl border bg-fog/50 px-3 font-mono text-sm uppercase tracking-[0.3em] placeholder:font-sans placeholder:normal-case placeholder:tracking-normal disabled:cursor-not-allowed"
              />
              <button disabled className="h-11 rounded-xl bg-brand-ink px-4 text-sm font-bold text-white disabled:opacity-50">
                {t("validate")}
              </button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{t("validateSoon")}</p>
          </Panel>

          <Panel title={t("paymentsTitle")} icon={CreditCard} iconTone={pendingPayments > 0 ? "amber" : "default"}>
            {pendingPayments === 0 ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {t("paymentsEmpty")}
              </p>
            ) : (
              <p className="text-sm font-semibold">{pendingPayments}</p>
            )}
          </Panel>

          <Panel title={t("pickupsTitle")} icon={ClipboardList} iconTone="info">
            {upcoming.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("pickupsEmpty")}</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {upcoming.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">
                      {o.customer.name ?? o.code} · {o.drop.title}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {formatCaracas(o.drop.pickupStartAt, "HH:mm")}–{formatCaracas(o.drop.pickupEndAt, "HH:mm")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
