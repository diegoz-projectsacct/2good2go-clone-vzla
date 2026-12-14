"use client";

import { useEffect, useState, type ReactNode } from "react";
import { UserButton } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import { Menu, ShoppingBag, X } from "lucide-react";
import type { MerchantRole } from "@prisma/client";
import { Link, usePathname } from "@/i18n/routing";
import { LanguageSwitcher } from "@/components/language-switcher";
import { adminNav, isActive, merchantNav, visibleNav } from "@/config/nav";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface AppShellProps {
  area: "merchant" | "admin";
  /** "/m/panaderia-x" or "/admin" (without locale) */
  base: string;
  title: string;
  /** other merchants this user belongs to, for the switcher */
  switcher?: { slug: string; name: string }[];
  role?: MerchantRole;
  hiddenNav?: string[];
  banner?: ReactNode;
  children: ReactNode;
}

/** Sidebar layout for the merchant console and the admin area (drawer on phones). */
export function AppShell({ area, base, title, switcher, role, hiddenNav, banner, children }: AppShellProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const t = useTranslations("Nav");
  const tc = useTranslations("Common");
  useEffect(() => setOpen(false), [pathname]);

  const groups = visibleNav(area === "admin" ? adminNav : merchantNav, role, hiddenNav);
  const hrefs = groups.flatMap((g) => g.items.map((i) => i.href));

  return (
    <div className="flex min-h-dvh bg-muted/40">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-64 shrink-0 bg-brand-ink text-white transition-transform md:sticky md:top-0 md:h-dvh md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-full flex-col overflow-y-auto p-4">
          <div className="mb-6 px-2">
            <p className="text-lg font-bold leading-tight">{siteConfig.name}</p>
            {switcher && switcher.length > 1 ? (
              <select
                aria-label={title}
                className="mt-2 w-full rounded-md bg-white/10 px-2 py-1 text-xs text-white"
                value={base.split("/").pop()}
                onChange={(e) => (window.location.href = window.location.pathname.replace(base, `/m/${e.target.value}`))}
              >
                {switcher.map((m) => (
                  <option key={m.slug} value={m.slug} className="text-black">
                    {m.name}
                  </option>
                ))}
              </select>
            ) : (
              <p className="text-xs text-white/60">{title}</p>
            )}
          </div>

          <nav className="flex flex-1 flex-col gap-5">
            {groups.map((group) => (
              <div key={group.key}>
                <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-white/40">{t(`groups.${group.key}`)}</p>
                <div className="flex flex-col gap-0.5">
                  {group.items.map((item) => (
                    <Link
                      key={item.key}
                      href={`${base}${item.href}`}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        isActive(pathname, base, item.href, hrefs) ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      {t(item.key)}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <Link href="/explorar" className="mt-6 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white">
            <ShoppingBag className="h-4 w-4" />
            {t("customerApp")}
          </Link>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setOpen(false)} />}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b bg-background/90 px-4 backdrop-blur md:px-8">
          <button className="-ml-1 p-1 md:hidden" onClick={() => setOpen((v) => !v)} aria-label={tc("menu")} aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <p className="truncate text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <UserButton />
          </div>
        </header>
        {banner}
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
