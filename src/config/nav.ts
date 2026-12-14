import {
  CircleDollarSign,
  ClipboardList,
  CreditCard,
  FileWarning,
  History,
  Landmark,
  LayoutDashboard,
  MapPinned,
  Package,
  Settings,
  ShieldCheck,
  Store,
  Sun,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { MerchantRole } from "@prisma/client";
import { MANAGERS, OWNERS } from "@/lib/roles";

export interface NavItem {
  key: string; // translation key in "Nav"
  href: string; // relative to the area base (/m/[org] or /admin)
  icon: LucideIcon;
  roles?: readonly MerchantRole[]; // omitted = every role
}

export interface NavGroup {
  key: string;
  items: NavItem[];
}

// Merchant console: what happens today first, then setup, then money.
export const merchantNav: NavGroup[] = [
  {
    key: "today",
    items: [
      { key: "today", href: "", icon: Sun },
      { key: "payments", href: "/pagos", icon: CreditCard },
      { key: "orders", href: "/pedidos", icon: ClipboardList },
    ],
  },
  {
    key: "sell",
    items: [
      { key: "bags", href: "/bolsas", icon: Package, roles: MANAGERS },
      { key: "stores", href: "/tiendas", icon: Store, roles: MANAGERS },
    ],
  },
  {
    key: "business",
    items: [
      { key: "earnings", href: "/ganancias", icon: Wallet, roles: MANAGERS },
      { key: "team", href: "/equipo", icon: Users, roles: OWNERS },
      { key: "settings", href: "/ajustes", icon: Settings, roles: OWNERS },
    ],
  },
];

export const adminNav: NavGroup[] = [
  {
    key: "platform",
    items: [
      { key: "dashboard", href: "", icon: LayoutDashboard },
      { key: "merchants", href: "/comercios", icon: ShieldCheck },
      { key: "zones", href: "/zonas", icon: MapPinned },
      { key: "rate", href: "/tasa", icon: Landmark },
      { key: "disputes", href: "/disputas", icon: FileWarning },
      { key: "commissions", href: "/comisiones", icon: CircleDollarSign },
      { key: "users", href: "/usuarios", icon: Users },
      { key: "audit", href: "/auditoria", icon: History },
    ],
  },
];

export function visibleNav(groups: NavGroup[], role?: MerchantRole, hidden: string[] = []): NavGroup[] {
  return groups
    .map((g) => ({
      ...g,
      items: g.items.filter((i) => (!role || !i.roles || i.roles.includes(role)) && !hidden.includes(i.key)),
    }))
    .filter((g) => g.items.length > 0);
}

/** Most specific item wins: on /pedidos/123 only "Pedidos" is active, "" only on the exact base. */
export function isActive(pathname: string, base: string, href: string, allHrefs: string[]): boolean {
  const full = `${base}${href}`;
  if (href === "") return pathname === base;
  if (pathname !== full && !pathname.startsWith(`${full}/`)) return false;
  return !allHrefs.some((h) => h.length > href.length && h.startsWith(href) && pathname.startsWith(`${base}${h}`));
}

