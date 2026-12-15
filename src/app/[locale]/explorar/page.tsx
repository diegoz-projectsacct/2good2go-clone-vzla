import { ShoppingBag } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EmptyState, PageHeader } from "@/components/shell/primitives";

// Placeholder: the bag list, filters and map arrive in phase 4.
export default async function ExplorePage({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  const t = await getTranslations("Explore");
  return (
    <main className="mx-auto max-w-xl px-4 py-6">
      <PageHeader title={t("title")} />
      <EmptyState icon={ShoppingBag} title={t("empty")}>
        {t("comingSoon")}
      </EmptyState>
    </main>
  );
}
