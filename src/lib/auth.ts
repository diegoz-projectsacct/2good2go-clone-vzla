import "server-only";
import { cache } from "react";
import { auth, currentUser } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import type { MerchantRole } from "@prisma/client";
import { db } from "@/lib/db";
import { parseAdminEmails } from "@/lib/roles";

export { ALL_ROLES, MANAGERS, OWNERS, assertRole, hasRole } from "@/lib/roles";

/**
 * The DB user for the signed-in Clerk user, created on first sight (mirrors Clerk into `User`).
 * Platform-admin status is re-synced from PLATFORM_ADMIN_EMAILS on every request, so removing
 * an email from the env var revokes access on the next visit.
 */
export const getDbUser = cache(async () => {
  const { userId } = await auth();
  if (!userId) return null;

  const admins = parseAdminEmails(process.env.PLATFORM_ADMIN_EMAILS);
  const existing = await db.user.findUnique({ where: { clerkId: userId } });
  if (existing) {
    const isAdmin = admins.has(existing.email);
    if (existing.isPlatformAdmin === isAdmin) return existing;
    return db.user.update({ where: { id: existing.id }, data: { isPlatformAdmin: isAdmin } });
  }

  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress?.toLowerCase();
  if (!clerkUser || !email) return null;

  const name = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null;
  // Upsert on email so a re-created Clerk account re-links to the same user
  return db.user.upsert({
    where: { email },
    update: { clerkId: userId },
    create: {
      clerkId: userId,
      email,
      name,
      phone: clerkUser.primaryPhoneNumber?.phoneNumber ?? null,
      imageUrl: clerkUser.imageUrl,
      isPlatformAdmin: admins.has(email),
    },
  });
});

export async function requireUser() {
  const user = await getDbUser();
  if (!user) redirect(`/${await getLocale()}/sign-in`);
  return user;
}

export type MerchantContext = Awaited<ReturnType<typeof requireMerchant>>;

/** Resolves the merchant from the URL slug and checks membership (cached per request). */
export const requireMerchant = cache(async (slug: string) => {
  const user = await requireUser();

  const membership = await db.membership.findFirst({
    where: { userId: user.id, merchant: { slug } },
    include: { merchant: true },
  });
  if (membership) {
    return { user, merchant: membership.merchant, role: membership.role, membershipId: membership.id as string | null };
  }

  // Platform admins can open any merchant console (support access)
  if (user.isPlatformAdmin) {
    const merchant = await db.merchant.findUnique({ where: { slug } });
    if (merchant) return { user, merchant, role: "OWNER" as MerchantRole, membershipId: null as string | null };
  }

  notFound();
});

/** Platform admin area. Non-admins get a 404 rather than a hint that /admin exists. */
export const requireAdmin = cache(async () => {
  const user = await requireUser();
  if (!user.isPlatformAdmin) notFound();
  return user;
});
