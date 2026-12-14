// Per-user page: never prerender.
export const dynamic = "force-dynamic";

import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { requireAdmin } from "@/lib/auth";
import { AppShell } from "@/components/shell/app-shell";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const t = await getTranslations("Admin");
  return (
    <AppShell area="admin" base="/admin" title={t("title")}>
      {children}
    </AppShell>
  );
}
