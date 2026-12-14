import type { ElementType, ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

const PANEL_ICON_TONE = {
  default: "bg-brand-soft text-brand",
  warn: "bg-red-50 text-red-600",
  info: "bg-sky-50 text-sky-700",
  amber: "bg-amber-50 text-amber-700",
} as const;

export function Panel({
  title,
  icon: Icon,
  iconTone = "default",
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  icon?: ElementType;
  iconTone?: keyof typeof PANEL_ICON_TONE;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("rounded-xl border bg-card", className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-5">
          <h2 className="flex items-center gap-2.5 font-semibold">
            {Icon && (
              <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", PANEL_ICON_TONE[iconTone])}>
                <Icon className="h-4 w-4" />
              </span>
            )}
            {title}
          </h2>
          {actions}
        </header>
      )}
      <div className={cn("p-4 sm:p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

export function KpiCard({ icon: Icon, label, value, hint, warn }: { icon: ElementType; label: string; value: ReactNode; hint?: ReactNode; warn?: boolean }) {
  return (
    <div className={cn("rounded-xl p-4", warn ? "border-2 border-amber-300 bg-amber-50" : "border bg-card")}>
      <Icon className="mb-2 h-5 w-5 text-muted-foreground" />
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children }: { icon: ElementType; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-card px-6 py-12 text-center">
      <Icon className="mb-3 h-10 w-10 text-muted-foreground/50" />
      <p className="font-medium">{title}</p>
      {children && <div className="mt-1 text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}

export function Field({ label, htmlFor, hint, children, className }: { label: string; htmlFor?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Shared list-table styles (desktop). On phones, list pages render cards instead. */
export const tableCls = {
  table: "w-full text-sm",
  head: "border-b text-left text-xs uppercase text-muted-foreground",
  th: "px-4 py-2 font-medium",
  row: "border-b last:border-0 hover:bg-muted/50",
  td: "px-4 py-2.5",
};

export function DescriptionList({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt className="text-xs uppercase text-muted-foreground">{k}</dt>
          <dd className="mt-0.5">{v ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}
