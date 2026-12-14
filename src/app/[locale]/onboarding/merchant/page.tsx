// Per-user page: never prerender.
export const dynamic = "force-dynamic";

import { Store } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth";
import { EmptyState, PageHeader } from "@/components/shell/primitives";

// Placeholder: the 4-step merchant wizard arrives in phase 3.
export default async function MerchantOnboardingPage() {
  await requireUser();
  const t = await getTranslations("Merchant");
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <PageHeader title={t("onboardingTitle")} />
      <EmptyState icon={Store} title={t("onboardingTitle")}>
        {t("onboardingSoon")}
      </EmptyState>
    </main>
  );
}
