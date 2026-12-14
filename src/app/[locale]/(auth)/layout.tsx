import type { ReactNode } from "react";
import { Link } from "@/i18n/routing";
import { siteConfig } from "@/config/site";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-brand-soft px-4 py-10">
      <Link href="/" className="text-xl font-extrabold text-brand">
        {siteConfig.name}
      </Link>
      {children}
    </main>
  );
}
