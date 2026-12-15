// Per-user page: never prerender.
export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getDbUser } from "@/lib/auth";
import { safeNextPath } from "@/lib/redirects";

/**
 * Post sign-in router:
 *  1. make sure the DB user exists (mirrors Clerk)
 *  2. accept pending team invitations sent to this email
 *  3. go to ?next= (same-site only), else merchant console / admin / explore
 */
export default async function AuthCallbackPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale } = await params;
  const { next: nextParam } = await searchParams;
  const user = await getDbUser();
  if (!user) redirect(`/${locale}/sign-in`);

  const invites = await db.invitation.findMany({
    where: { email: user.email, status: "PENDING", expiresAt: { gt: new Date() } },
  });
  for (const inv of invites) {
    await db.$transaction([
      db.membership.upsert({
        where: { userId_merchantId: { userId: user.id, merchantId: inv.merchantId } },
        update: {},
        create: { userId: user.id, merchantId: inv.merchantId, role: inv.role },
      }),
      db.invitation.update({ where: { id: inv.id }, data: { status: "ACCEPTED", acceptedAt: new Date() } }),
    ]);
  }

  const next = safeNextPath(nextParam);
  if (next) redirect(next);

  const membership = await db.membership.findFirst({
    where: { userId: user.id },
    include: { merchant: { select: { slug: true } } },
    orderBy: { createdAt: "asc" },
  });
  if (membership) redirect(`/${locale}/m/${membership.merchant.slug}`);
  if (user.isPlatformAdmin) redirect(`/${locale}/admin`);
  redirect(`/${locale}/explorar`);
}
