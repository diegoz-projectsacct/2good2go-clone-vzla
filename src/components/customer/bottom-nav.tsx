"use client";

import { ClipboardList, Map, Search, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/routing";
import { cn } from "@/lib/utils";

/**
 * The customer app's tab bar (phones). Mapa, Pedidos and Perfil arrive in later phases: they
 * show as "Pronto" and are not links yet.
 */
export function BottomNav() {
  const t = useTranslations("Explore.nav");
  const pathname = usePathname();
  const tabs = [
    { key: "explore", href: "/explorar", icon: Search, ready: true },
    { key: "map", href: "/explorar", icon: Map, ready: false },
    { key: "orders", href: "/pedidos", icon: ClipboardList, ready: false },
    { key: "profile", href: "/perfil", icon: User, ready: false },
  ] as const;

  return (
    <nav
      aria-label={t("explore")}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-ink/10 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4">
        {tabs.map(({ key, href, icon: Icon, ready }) => {
          const active = ready && pathname.startsWith(href);
          const inner = (
            <>
              <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} />
              <span className="text-[11px] font-semibold">{t(key)}</span>
              {!ready && <span className="absolute right-3 top-1.5 rounded-full bg-lavender/60 px-1.5 text-[9px] font-bold text-brand-ink">{t("soon")}</span>}
            </>
          );
          const cls = cn("relative flex h-16 flex-col items-center justify-center gap-1", active ? "text-brand" : "text-brand-ink/45");
          return (
            <li key={key}>
              {ready ? (
                <Link href={href} className={cls} aria-current={active ? "page" : undefined}>
                  {inner}
                </Link>
              ) : (
                <span className={cn(cls, "cursor-default")} aria-disabled>
                  {inner}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
