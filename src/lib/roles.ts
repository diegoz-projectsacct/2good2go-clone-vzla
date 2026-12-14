// Pure role/permission helpers (no server imports, so they're unit-testable and client-safe).
import type { MerchantRole } from "@prisma/client";

export const ALL_ROLES: MerchantRole[] = ["OWNER", "MANAGER", "STAFF"];
export const MANAGERS: MerchantRole[] = ["OWNER", "MANAGER"];
export const OWNERS: MerchantRole[] = ["OWNER"];

export class ForbiddenError extends Error {
  constructor(message = "No tienes permiso para hacer esto.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export function hasRole(role: MerchantRole, allowed: readonly MerchantRole[]): boolean {
  return allowed.includes(role);
}

export function assertRole(ctx: { role: MerchantRole }, allowed: readonly MerchantRole[]): void {
  if (!hasRole(ctx.role, allowed)) throw new ForbiddenError();
}

/** Parses PLATFORM_ADMIN_EMAILS ("a@x.com, B@y.com") into a lower-cased set. */
export function parseAdminEmails(raw: string | undefined): Set<string> {
  return new Set(
    (raw ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}
