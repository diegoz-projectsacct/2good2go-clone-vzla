import type { ReactNode } from "react";
import { Link } from "@/i18n/routing";
import { BrandLogo } from "@/components/brand-logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-fog px-4 py-10">
      <Link href="/" className="text-brand-ink">
        <BrandLogo className="text-lg" markClassName="h-9" place="Caracas" />
      </Link>
      {children}
    </main>
  );
}
