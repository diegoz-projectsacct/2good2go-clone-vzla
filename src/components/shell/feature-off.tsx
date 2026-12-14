import { PowerOff } from "lucide-react";
import type { ReactNode } from "react";

/** Shown instead of a page whose feature is switched off for this merchant. */
export function FeatureOff({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mx-auto mt-16 max-w-md rounded-xl border bg-card p-8 text-center">
      <PowerOff className="mx-auto h-8 w-8 text-muted-foreground" />
      <h1 className="mt-4 text-lg font-semibold">{title}</h1>
      {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
