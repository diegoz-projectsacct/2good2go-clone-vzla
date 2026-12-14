import { defineRouting } from "next-intl/routing";
import { createNavigation } from "next-intl/navigation";

export const routing = defineRouting({
  locales: ["es", "en"],
  defaultLocale: "es",
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];

export const isLocale = (v: string | undefined): v is Locale => !!v && (routing.locales as readonly string[]).includes(v);

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
