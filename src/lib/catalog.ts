import "server-only";
import { DropStatus, Prisma, StoreCategory } from "@prisma/client";
import { db } from "@/lib/db";
import { caracasDateKey } from "@/lib/time";

/**
 * Demo merchants (seed data, isDemo) are listed in development. In production they only show
 * when SHOW_DEMO_DATA=true, so seeded real-world names never look like real partners.
 */
export function showDemoData(): boolean {
  return process.env.SHOW_DEMO_DATA === "true" || process.env.NODE_ENV !== "production";
}

/** Categories offered as filter chips, in display order. */
export const BROWSE_CATEGORIES = [StoreCategory.BAKERY, StoreCategory.CAFE, StoreCategory.RESTAURANT, StoreCategory.DESSERTS] as const;

export function parseCategory(v: string | undefined): StoreCategory | undefined {
  return v && (Object.values(StoreCategory) as string[]).includes(v) ? (v as StoreCategory) : undefined;
}

/** Customer-visible store: active, belonging to an ACTIVE merchant (and not demo, unless allowed). */
function visibleStore(): Prisma.StoreWhereInput {
  return {
    active: true,
    merchant: { status: "ACTIVE", ...(showDemoData() ? {} : { isDemo: false }) },
  };
}

const todayDate = () => new Date(`${caracasDateKey()}T00:00:00Z`);

const dropInclude = {
  store: { include: { zone: true, merchant: { select: { isDemo: true } } } },
} satisfies Prisma.BagDropInclude;

export type CatalogDrop = Prisma.BagDropGetPayload<{ include: typeof dropInclude }>;

export async function getZones() {
  return db.zone.findMany({ where: { active: true }, orderBy: { sortOrder: "asc" } });
}

/** Today's drops for the explore list, split into "open" (bookable or upcoming) and "closed". */
export async function getTodayDrops(filters: { zone?: string; category?: StoreCategory; q?: string }) {
  const q = filters.q?.trim();
  const drops = await db.bagDrop.findMany({
    where: {
      date: todayDate(),
      status: { not: DropStatus.CANCELLED },
      ...(filters.category ? { category: filters.category } : {}),
      store: {
        ...visibleStore(),
        ...(filters.zone ? { zone: { slug: filters.zone } } : {}),
      },
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              { store: { name: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    include: dropInclude,
    orderBy: [{ pickupStartAt: "asc" }, { id: "asc" }],
  });

  const isOpen = (d: CatalogDrop) => d.status === DropStatus.LIVE || d.status === DropStatus.SCHEDULED;
  return { open: drops.filter(isOpen), closed: drops.filter((d) => !isOpen(d)) };
}

/** A single drop for its detail page (null when it isn't customer-visible). */
export async function getDrop(id: string) {
  return db.bagDrop.findFirst({
    where: { id, store: visibleStore() },
    include: { store: { include: { zone: true, merchant: { select: { features: true } } } } },
  });
}

/** The newest exchange rate, used to show bolívares next to dollars. */
export async function getCurrentRate() {
  return db.exchangeRate.findFirst({ orderBy: [{ effectiveDate: "desc" }, { fetchedAt: "desc" }] });
}

/** Bags left to reserve. */
export function bagsLeft(d: { quantity: number; reservedCount: number; soldCount: number }): number {
  return Math.max(0, d.quantity - d.reservedCount - d.soldCount);
}
