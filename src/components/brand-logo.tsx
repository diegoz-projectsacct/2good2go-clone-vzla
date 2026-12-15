import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

/**
 * The empanada mark + lowercase serif wordmark. `place` adds the small tracked city label;
 * `markOnly` for tight spots; `badge` sets the mark on a white disc (for orange backgrounds).
 */
export function BrandLogo({
  className,
  markClassName,
  place,
  markOnly = false,
  badge = false,
}: {
  className?: string;
  markClassName?: string;
  place?: string;
  markOnly?: boolean;
  badge?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className={cn("inline-flex shrink-0", badge && "rounded-full bg-white px-2 py-1.5 shadow-sm")}>
        <Image
          src="/brand/sobrify-mark.png"
          alt={markOnly ? siteConfig.name : ""}
          width={445}
          height={255}
          priority
          className={cn("h-6 w-auto", markClassName)}
        />
      </span>
      {!markOnly && (
        <span className="flex items-baseline gap-2">
          <span className="font-display text-[1.6em] font-bold lowercase leading-none tracking-tight">{siteConfig.name}</span>
          {place && <span className="text-[0.6em] font-semibold uppercase tracking-[0.2em] opacity-60">{place}</span>}
        </span>
      )}
    </span>
  );
}
