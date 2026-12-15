import Image from "next/image";
import { Clock, MapPin, Star } from "lucide-react";
import { Link } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export interface DropCardData {
  id: string;
  photoUrl: string | null;
  storeName: string;
  title: string;
  zoneName: string;
  pickupLabel: string; // "Recogida: 18:00 – 19:30"
  price: string; // "$3,50 · Bs. 1.050,00"
  value: string; // "$8,00"
  badge: string; // "Quedan 3 bolsas" / "Agotada" / "Cerrada"
  rating: string | null; // "4,8" or null for new stores
  newLabel: string;
  muted?: boolean; // sold out or closed
}

/** One bag in the explore list: photo with the stock badge, store, pickup window, price. */
export function DropCard({ d }: { d: DropCardData }) {
  return (
    <Link
      href={`/bolsa/${d.id}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_8px_30px_-14px_rgba(30,30,30,0.3)] ring-1 ring-brand-ink/5 transition-transform hover:-translate-y-0.5",
        d.muted && "opacity-60 saturate-50 hover:translate-y-0",
      )}
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-fog">
        {d.photoUrl && (
          <Image
            src={d.photoUrl}
            alt=""
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <span
          className={cn(
            "absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide",
            d.muted ? "bg-brand-ink text-white" : "bg-brand text-white",
          )}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
          {d.badge}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="font-display text-lg font-bold leading-tight">{d.storeName}</p>
          <span className="mt-0.5 inline-flex shrink-0 items-center gap-1 text-xs font-bold">
            {d.rating ? (
              <>
                <Star className="h-3.5 w-3.5 fill-cambur text-cambur" /> {d.rating}
              </>
            ) : (
              <span className="rounded-full bg-lavender/40 px-2 py-0.5 text-[10px]">{d.newLabel}</span>
            )}
          </span>
        </div>
        <p className="text-sm text-brand-ink/70">{d.title}</p>
        <p className="flex items-center gap-1.5 text-xs text-brand-ink/50">
          <Clock className="h-3.5 w-3.5" /> {d.pickupLabel}
          <span aria-hidden>·</span>
          <MapPin className="h-3.5 w-3.5" /> {d.zoneName}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className="font-display text-[17px] font-bold">{d.price}</p>
          <p className="text-xs text-brand-ink/40 line-through">{d.value}</p>
        </div>
      </div>
    </Link>
  );
}
