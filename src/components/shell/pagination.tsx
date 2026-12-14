import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { pageList } from "@/lib/pagination";

/** Server-rendered pagination: "Mostrando 51–100 de 1.629" + ‹ 1 … 4 5 6 … 33 ›. */
export function Pagination({
  page,
  pageSize,
  total,
  href,
  more,
  className,
}: {
  page: number;
  pageSize: number;
  total: number;
  href: (page: number) => string;
  /** e.g. "Mostrar 25 más": links to a bigger ?size= */
  more?: { href: string; count: number };
  className?: string;
}) {
  const t = useTranslations("Common");
  const locale = useLocale();
  const nf = new Intl.NumberFormat(locale === "es" ? "es-VE" : "en-US");
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const btn = "inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm";

  return (
    <div className={cn("flex flex-col items-center justify-between gap-2 sm:flex-row", className)}>
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xs text-muted-foreground">{t("showing", { from: nf.format(from), to: nf.format(to), total: nf.format(total) })}</p>
        {more && (
          <Link href={more.href} scroll={false} className="inline-flex h-9 items-center gap-1 rounded-lg border bg-card px-3 text-sm font-medium text-brand hover:bg-brand-soft">
            <ChevronDown className="h-4 w-4" /> {t("showMore", { count: more.count })}
          </Link>
        )}
      </div>
      {pages > 1 && (
        <nav className="flex items-center gap-1" aria-label={t("pagination")}>
          {page > 1 ? (
            <Link href={href(page - 1)} className={cn(btn, "border bg-card hover:bg-muted")} aria-label={t("previous")}>
              <ChevronLeft className="h-4 w-4" />
            </Link>
          ) : (
            <span className={cn(btn, "border bg-card opacity-40")}>
              <ChevronLeft className="h-4 w-4" />
            </span>
          )}
          {pageList(page, pages).map((p, i) =>
            p === "…" ? (
              <span key={`gap${i}`} className="px-1 text-sm text-muted-foreground">
                …
              </span>
            ) : (
              <Link
                key={p}
                href={href(p)}
                aria-current={p === page ? "page" : undefined}
                className={cn(btn, p === page ? "bg-primary font-semibold text-primary-foreground" : "hover:bg-muted")}
              >
                {p}
              </Link>
            ),
          )}
          {page < pages ? (
            <Link href={href(page + 1)} className={cn(btn, "border bg-card hover:bg-muted")} aria-label={t("next")}>
              <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <span className={cn(btn, "border bg-card opacity-40")}>
              <ChevronRight className="h-4 w-4" />
            </span>
          )}
        </nav>
      )}
    </div>
  );
}
