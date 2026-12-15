import type { ReactNode } from "react";
import Image from "next/image";
import { ArrowRight, Check, ChevronDown, Clock, MapPin, Plus, Search } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { LanguageSwitcher } from "@/components/language-switcher";
import { BrandLogo } from "@/components/brand-logo";
import { cn } from "@/lib/utils";

type T = Awaited<ReturnType<typeof getTranslations<"Landing">>>;

const ZONES = ["chacao", "altamira", "las-mercedes"] as const;

export default async function LandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("Landing");

  return (
    <div className="min-h-dvh overflow-x-clip bg-white text-brand-ink">
      <SiteHeader t={t} />
      <main>
        <Hero t={t} locale={locale} />
        <TodayBags t={t} />
        <HowItWorks t={t} />
        <AppSection t={t} />
        <Why t={t} />
        <Join t={t} />
        <Faq t={t} />
      </main>
      <SiteFooter t={t} />
    </div>
  );
}

/* ───────────────────────── primitives ───────────────────────── */

const container = "mx-auto w-full max-w-6xl px-5";
const h2 = "font-display text-3xl font-bold tracking-tight sm:text-[2.75rem] sm:leading-[1.1]";

/** Wavy edge at the bottom of a coloured band; its colour is the next section's background. */
function Wave({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      className={cn("block h-12 w-full sm:h-20", flip && "rotate-180", className)}
    >
      <path d="M0 50 C 200 95, 420 5, 720 40 S 1200 90, 1440 35 L1440 90 L0 90 Z" fill="currentColor" />
    </svg>
  );
}

function Pill({
  href,
  children,
  variant = "orange",
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: "orange" | "dark" | "white";
  className?: string;
}) {
  const styles = {
    orange: "bg-brand text-white hover:bg-brand/90",
    dark: "bg-brand-ink text-white hover:bg-brand-ink/85",
    white: "bg-white text-brand-ink hover:bg-white/90",
  }[variant];
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-bold transition-all hover:-translate-y-0.5 active:translate-y-0",
        styles,
        className,
      )}
    >
      {children}
    </Link>
  );
}

/* ───────────────────────── header ───────────────────────── */

function SiteHeader({ t }: { t: T }) {
  return (
    <header className="sticky top-0 z-40 bg-brand">
      <div className={cn(container, "flex h-16 items-center justify-between gap-4")}>
        <Link href="/" aria-label="Sobrify">
          <BrandLogo className="text-[15px]" markClassName="h-5" badge />
        </Link>
        <nav className="hidden items-center gap-7 text-[15px] font-semibold md:flex">
          <a href="#como-funciona" className="hover:opacity-70">{t("nav.how")}</a>
          <a href="#comercios" className="hover:opacity-70">{t("nav.merchants")}</a>
          <a href="#ayuda" className="hover:opacity-70">{t("nav.faq")}</a>
        </nav>
        <div className="flex items-center gap-3">
          <LanguageSwitcher className="rounded-full bg-white/25 px-2 py-1.5 text-xs font-bold focus:outline-none" />
          <Pill href="/sign-in" variant="dark" className="h-10 px-5 text-sm">
            {t("nav.signIn")}
          </Pill>
        </div>
      </div>
    </header>
  );
}

/* ───────────────────────── hero ───────────────────────── */

const CATEGORIES = [
  { key: "bakery", emoji: "🥐", pos: "left-[2%] top-[8%]", tilt: "-rotate-6" },
  { key: "cafe", emoji: "☕", pos: "left-[9%] top-[48%]", tilt: "rotate-3" },
  { key: "dessert", emoji: "🍰", pos: "left-[1%] bottom-[2%]", tilt: "-rotate-3" },
  { key: "empanada", emoji: "🥟", pos: "right-[2%] top-[8%]", tilt: "rotate-6" },
  { key: "pizza", emoji: "🍕", pos: "right-[9%] top-[48%]", tilt: "-rotate-3" },
  { key: "sushi", emoji: "🍣", pos: "right-[1%] bottom-[2%]", tilt: "rotate-3" },
] as const;

function CategoryBubble({ emoji, label, className }: { emoji: string; label: string; className?: string }) {
  return (
    <Link href="/explorar" className={cn("group flex w-24 shrink-0 flex-col items-center gap-2", className)}>
      <span className="grid h-20 w-20 place-items-center rounded-full bg-white text-4xl shadow-[0_10px_30px_-12px_rgba(30,30,30,0.35)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105 lg:h-24 lg:w-24 lg:text-5xl">
        {emoji}
      </span>
      <span className="rounded-full bg-white px-3 py-1 text-xs font-bold shadow-sm">{label}</span>
    </Link>
  );
}

function Hero({ t, locale }: { t: T; locale: string }) {
  return (
    <section className="relative bg-brand">
      <div className={cn(container, "relative pb-10 pt-10 sm:pt-16 lg:pb-16")}>
        {/* floating category bubbles (desktop) */}
        <div className="pointer-events-none absolute inset-0 hidden lg:block">
          {CATEGORIES.map((c) => (
            <div key={c.key} className={cn("pointer-events-auto absolute", c.pos, c.tilt)}>
              <CategoryBubble emoji={c.emoji} label={t(`hero.cat.${c.key}`)} />
            </div>
          ))}
        </div>

        <div className="relative mx-auto max-w-2xl text-center">
          <h1 className="font-display text-[3.25rem] font-bold leading-[0.95] tracking-tight text-white sm:text-7xl lg:text-[5.5rem]">
            {t("hero.titleA")}
            <br />
            <span className="text-brand-ink">{t("hero.titleB")}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-lg font-medium leading-relaxed text-brand-ink">{t("hero.subtitle")}</p>

          {/* zone search: a plain GET form, works without JS */}
          <form
            action={`/${locale}/explorar`}
            method="get"
            className="mx-auto mt-9 flex max-w-xl flex-col gap-2 rounded-[1.75rem] bg-white p-2 shadow-[0_20px_50px_-20px_rgba(30,30,30,0.4)] sm:flex-row sm:rounded-full"
          >
            <label className="relative flex flex-1 items-center">
              <span className="sr-only">{t("hero.zoneLabel")}</span>
              <MapPin className="pointer-events-none absolute left-4 h-5 w-5 text-brand" />
              <select
                name="zona"
                defaultValue=""
                className="h-12 w-full appearance-none rounded-full bg-transparent pl-12 pr-10 text-[15px] font-semibold focus:outline-none"
              >
                <option value="" disabled>
                  {t("hero.zonePlaceholder")}
                </option>
                {ZONES.map((z) => (
                  <option key={z} value={z}>
                    {t(`zones.${z}`)}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 h-4 w-4 text-brand-ink/40" />
            </label>
            <button
              type="submit"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-ink px-7 text-[15px] font-bold text-white transition-colors hover:bg-brand-ink/85"
            >
              <Search className="h-4 w-4" /> {t("hero.search")}
            </button>
          </form>
          <p className="mt-4 text-sm font-semibold text-brand-ink/80">{t("hero.note")}</p>
        </div>

        {/* category bubbles (mobile/tablet): a swipeable row */}
        <div className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:hidden">
          {CATEGORIES.map((c) => (
            <CategoryBubble key={c.key} emoji={c.emoji} label={t(`hero.cat.${c.key}`)} />
          ))}
        </div>
      </div>
      <Wave className="text-white" />
    </section>
  );
}

/* ───────────────────────── today's bags (examples) ───────────────────────── */

function TodayBags({ t }: { t: T }) {
  const bags = [
    { title: t("today.b1"), shop: t("today.s1"), zone: t("zones.altamira"), photo: "/imgs/bags/panaderia.jpeg", price: "$3,50", value: "$8", time: "18:00", left: 3 },
    { title: t("today.b2"), shop: t("today.s2"), zone: t("zones.las-mercedes"), photo: "/imgs/bags/burger.jpeg", price: "$5", value: "$12", time: "21:30", left: 2 },
    { title: t("today.b3"), shop: t("today.s3"), zone: t("zones.las-mercedes"), photo: "/imgs/bags/sushi.jpeg", price: "$6", value: "$14", time: "21:00", left: 1 },
    { title: t("today.b4"), shop: t("today.s4"), zone: t("zones.chacao"), photo: "/imgs/bags/pollo.jpeg", price: "$5", value: "$11", time: "20:00", left: 4 },
    { title: t("today.b5"), shop: t("today.s5"), zone: t("zones.chacao"), photo: "/imgs/bags/pizza.jpeg", price: "$4", value: "$9", time: "21:00", left: 2 },
  ];
  return (
    <section className="py-16 sm:py-20">
      <div className={container}>
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className={h2}>{t("today.title")}</h2>
            <p className="mt-2 text-brand-ink/60">{t("today.subtitle")}</p>
          </div>
          <Link href="/explorar" className="hidden shrink-0 items-center gap-1.5 font-bold text-brand hover:underline sm:inline-flex">
            {t("today.seeAll")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ul className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] xl:mx-0 xl:grid xl:grid-cols-5 xl:overflow-visible xl:px-0">
          {bags.map((b) => (
            <li key={b.title} className="flex w-64 shrink-0 snap-start xl:w-auto">
              <Link
                href="/explorar"
                className="group flex w-full flex-col overflow-hidden rounded-3xl bg-white shadow-[0_8px_30px_-12px_rgba(30,30,30,0.25)] ring-1 ring-brand-ink/5 transition-transform hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-fog">
                  <Image
                    src={b.photo}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 220px, 256px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-brand px-2.5 py-1 text-[11px] font-bold text-white">{t("today.left", { count: b.left })}</span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="font-display text-lg font-bold leading-tight">{b.title}</p>
                  <p className="mt-1 text-sm text-brand-ink/55">
                    {b.shop} · {b.zone}
                  </p>
                  <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-fog px-2.5 py-1 text-xs font-semibold">
                      <Clock className="h-3.5 w-3.5" /> {t("today.pickup", { time: b.time })}
                    </span>
                    <span className="text-right leading-none">
                      <span className="block text-[11px] text-brand-ink/40 line-through">{t("today.value", { value: b.value })}</span>
                      <span className="font-display text-2xl font-bold text-brand">{b.price}</span>
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ───────────────────────── how it works ───────────────────────── */

function HowItWorks({ t }: { t: T }) {
  const steps = [
    { emoji: "🔎", bg: "bg-brand/20", title: t("how.s1t"), body: t("how.s1d") },
    { emoji: "🛍️", bg: "bg-lavender/60", title: t("how.s2t"), body: t("how.s2d") },
    { emoji: "📲", bg: "bg-fog", title: t("how.s3t"), body: t("how.s3d") },
    { emoji: "🥐", bg: "bg-brand/10", title: t("how.s4t"), body: t("how.s4d") },
  ];
  return (
    <section id="como-funciona" className="scroll-mt-16 pb-20 sm:pb-28">
      <div className={container}>
        <div className="text-center">
          <h2 className={h2}>{t("how.title")}</h2>
          <p className="mt-2 text-brand-ink/60">{t("how.subtitle")}</p>
        </div>
        <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="flex flex-col items-center text-center">
              <span className={cn("relative grid h-32 w-32 place-items-center rounded-[42%_58%_55%_45%/50%_45%_55%_50%] text-6xl", s.bg)}>
                {s.emoji}
                <span className="absolute -right-1 -top-1 grid h-9 w-9 place-items-center rounded-full bg-brand-ink text-sm font-bold text-white">{i + 1}</span>
              </span>
              <h3 className="mt-6 font-display text-2xl font-bold">{s.title}</h3>
              <p className="mt-2 max-w-[16rem] text-[15px] leading-relaxed text-brand-ink/60">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ───────────────────────── app showcase ───────────────────────── */

function AppSection({ t }: { t: T }) {
  return (
    <section className="relative bg-lavender/35">
      <Wave flip className="text-white" />
      <div className={cn(container, "grid items-center gap-10 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:py-16")}>
        <div>
          <h2 className={h2}>{t("app.title")}</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-brand-ink/70">{t("app.subtitle")}</p>
          <ul className="mt-7 space-y-3">
            {(["b1", "b2", "b3"] as const).map((k) => (
              <li key={k} className="flex items-center gap-3 text-[15px] font-semibold">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand text-white">
                  <Check className="h-4 w-4" strokeWidth={3} />
                </span>
                {t(`app.${k}`)}
              </li>
            ))}
          </ul>
          <Pill href="/explorar" className="mt-9">
            {t("app.cta")} <ArrowRight className="h-4 w-4" />
          </Pill>
        </div>
        <figure>
          {/* #ececec is the screenshot's own backdrop */}
          <div className="overflow-hidden rounded-[2rem] bg-[#ececec] shadow-[0_30px_60px_-30px_rgba(30,30,30,0.45)]">
            <Image src="/imgs/app-screens.jpeg" alt={t("app.alt")} width={1344} height={756} sizes="(min-width: 1024px) 620px, 100vw" className="h-auto w-full" />
          </div>
          <figcaption className="mt-3 text-center text-xs text-brand-ink/45">{t("app.caption")}</figcaption>
        </figure>
      </div>
      <Wave className="text-white" />
    </section>
  );
}

/* ───────────────────────── why ───────────────────────── */

function Why({ t }: { t: T }) {
  const items = [
    { emoji: "💸", bg: "bg-brand/20", title: t("why.saveT"), body: t("why.saveD") },
    { emoji: "🧭", bg: "bg-lavender/60", title: t("why.discoverT"), body: t("why.discoverD") },
    { emoji: "🌱", bg: "bg-fog", title: t("why.wasteT"), body: t("why.wasteD") },
  ];
  return (
    <section className="py-20 sm:py-28">
      <div className={cn(container, "grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16")}>
        <div className="mx-auto w-full max-w-sm overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-30px_rgba(30,30,30,0.45)] lg:max-w-none">
          <Image
            src="/imgs/promo-lo-bueno-no-se-bota.jpeg"
            alt={t("why.posterAlt")}
            width={895}
            height={1120}
            sizes="(min-width: 1024px) 460px, 384px"
            className="h-auto w-full"
          />
        </div>
        <div>
          <h2 className={h2}>{t("why.title")}</h2>
          <ul className="mt-10 space-y-7">
            {items.map((it) => (
              <li key={it.title} className="flex gap-5">
                <span className={cn("grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl", it.bg)}>{it.emoji}</span>
                <div>
                  <h3 className="font-display text-xl font-bold">{it.title}</h3>
                  <p className="mt-1 leading-relaxed text-brand-ink/65">{it.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── join (merchants + customers) ───────────────────────── */

function Join({ t }: { t: T }) {
  return (
    <section id="comercios" className="scroll-mt-16 pb-20 sm:pb-28">
      <div className={cn(container, "grid gap-5 lg:grid-cols-[1.35fr_1fr]")}>
        <div className="relative overflow-hidden rounded-[2rem] bg-brand p-8 text-white sm:p-10">
          <span aria-hidden className="absolute -bottom-6 -right-4 text-[9rem] leading-none opacity-90 sm:text-[11rem]">🥖</span>
          <div className="relative max-w-md">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">{t("join.mTitle")}</h2>
            <p className="mt-3 text-lg leading-relaxed text-white/90">{t("join.mText")}</p>
            <ul className="mt-6 space-y-2.5">
              {(["mP1", "mP2", "mP3"] as const).map((k) => (
                <li key={k} className="flex items-start gap-2.5 font-semibold">
                  <Check className="mt-0.5 h-5 w-5 shrink-0 text-white" strokeWidth={3} />
                  {t(`join.${k}`)}
                </li>
              ))}
            </ul>
            <Pill href="/onboarding/merchant" variant="white" className="mt-8">
              {t("join.mCta")} <ArrowRight className="h-4 w-4" />
            </Pill>
          </div>
        </div>
        <div className="relative flex flex-col overflow-hidden rounded-[2rem] bg-lavender p-8 sm:p-10">
          <span aria-hidden className="absolute -bottom-4 -right-2 text-[8rem] leading-none sm:text-[9rem]">🛍️</span>
          <div className="relative max-w-xs">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">{t("join.cTitle")}</h2>
            <p className="mt-3 text-lg leading-relaxed text-brand-ink/75">{t("join.cText")}</p>
          </div>
          <Pill href="/sign-up" variant="dark" className="relative mt-8 w-fit">
            {t("join.cCta")} <ArrowRight className="h-4 w-4" />
          </Pill>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── FAQ ───────────────────────── */

function Faq({ t }: { t: T }) {
  const qs = (["1", "2", "3", "4"] as const).map((n) => ({ q: t(`faq.q${n}`), a: t(`faq.a${n}`) }));
  return (
    <section id="ayuda" className="scroll-mt-16 bg-fog">
      <Wave flip className="text-white" />
      <div className={cn(container, "max-w-3xl py-12 sm:py-16")}>
        <h2 className={cn(h2, "text-center")}>{t("faq.title")}</h2>
        <div className="mt-10 space-y-3">
          {qs.map(({ q, a }) => (
            <details key={q} className="group rounded-3xl bg-white px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold">
                {q}
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand text-white transition-transform duration-300 group-open:rotate-45">
                  <Plus className="h-4 w-4" strokeWidth={3} />
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-brand-ink/65">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── footer ───────────────────────── */

function SiteFooter({ t }: { t: T }) {
  const head = "text-sm font-bold text-white";
  const link = "text-sm text-white/65 transition-colors hover:text-white";
  return (
    <footer className="bg-fog">
      <div className="bg-brand-ink text-white" style={{ borderTopLeftRadius: "2.5rem", borderTopRightRadius: "2.5rem" }}>
        <div className={cn(container, "grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]")}>
          <div>
            <BrandLogo className="text-[15px]" markClassName="h-7" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">{t("footer.blurb")}</p>
          </div>
          <div>
            <p className={head}>{t("footer.explore")}</p>
            <ul className="mt-4 space-y-2.5">
              <li><Link href="/explorar" className={link}>{t("nav.browse")}</Link></li>
              <li><a href="#como-funciona" className={link}>{t("nav.how")}</a></li>
              <li><a href="#ayuda" className={link}>{t("nav.faq")}</a></li>
            </ul>
          </div>
          <div>
            <p className={head}>{t("footer.business")}</p>
            <ul className="mt-4 space-y-2.5">
              <li><Link href="/onboarding/merchant" className={link}>{t("join.mCta")}</Link></li>
              <li><Link href="/sign-in" className={link}>{t("nav.signIn")}</Link></li>
            </ul>
          </div>
          <div>
            <p className={head}>{t("footer.zones")}</p>
            <ul className="mt-4 space-y-2.5">
              {ZONES.map((z) => (
                <li key={z}>
                  <Link href={`/explorar?zona=${z}`} className={link}>
                    {t(`zones.${z}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className={cn(container, "flex flex-col gap-3 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between")}>
            <p>{t("footer.rights", { year: new Date().getFullYear() })}</p>
            <LanguageSwitcher className="w-fit rounded-full bg-white/10 px-3 py-1.5 text-xs text-white focus:outline-none [&>option]:text-brand-ink" />
          </div>
        </div>
      </div>
    </footer>
  );
}
