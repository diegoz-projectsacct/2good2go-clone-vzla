import { LayoutDashboard } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/auth";
import { EmptyState, PageHeader } from "@/components/shell/primitives";

export default async function AdminHomePage() {
  await requireAdmin();
  const t = await getTranslations("Admin");
  return (
    <>
      <PageHeader title={t("title")} />
      <EmptyState icon={LayoutDashboard} title={t("title")}>
        {t("phase1")}
      </EmptyState>
    </>
  );
}
