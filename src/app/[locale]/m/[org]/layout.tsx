// Per-user page: never prerender.
export const dynamic = "force-dynamic";

import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireMerchant } from "@/lib/auth";
import { hiddenNavKeys, readFeatures } from "@/lib/features";
import { AppShell } from "@/components/shell/app-shell";

export default async function MerchantLayout({ children, params }: { children: ReactNode; params: Promise<{ org: string }> }) {
  const ctx = await requireMerchant((await params).org);
  const t = await getTranslations("Merchant");

  const merchants = await db.merchant.findMany({
    where: { memberships: { some: { userId: ctx.user.id } } },
    select: { slug: true, tradeName: true },
    orderBy: { tradeName: "asc" },
  });

  const status = ctx.merchant.status;
  const banner =
    status === "ACTIVE" ? null : (
      <div className={status === "SUSPENDED" ? "bg-red-50 px-4 py-2 text-sm text-red-800 md:px-8" : "bg-amber-50 px-4 py-2 text-sm text-amber-900 md:px-8"}>
        {status === "SUSPENDED" ? t("suspended") : t("pending")}
      </div>
    );

  return (
    <AppShell
      area="merchant"
      base={`/m/${ctx.merchant.slug}`}
      title={ctx.merchant.tradeName}
      switcher={merchants.map((m) => ({ slug: m.slug, name: m.tradeName }))}
      role={ctx.role}
      hiddenNav={hiddenNavKeys(readFeatures(ctx.merchant.features))}
      banner={banner}
    >
      {children}
    </AppShell>
  );
}
