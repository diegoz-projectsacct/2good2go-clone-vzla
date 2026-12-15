import { Sun } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireMerchant } from "@/lib/auth";
import { EmptyState, PageHeader } from "@/components/shell/primitives";

// "Hoy" placeholder: drops, payment queue and pickups arrive in phase 3.
export default async function MerchantTodayPage({ params }: { params: Promise<{ org: string }> }) {
  const ctx = await requireMerchant((await params).org);
  const t = await getTranslations("Merchant");
  return (
    <>
      <PageHeader title={t("welcome", { name: ctx.user.name ?? ctx.user.email })} description={ctx.merchant.tradeName} />
      <EmptyState icon={Sun} title={t("consoleTitle")}>
        {t("phase1")}
      </EmptyState>
    </>
  );
}
