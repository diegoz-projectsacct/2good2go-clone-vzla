import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import createIntlMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

const handleI18nRouting = createIntlMiddleware(routing);

// Need a session. Per-merchant and admin access are checked on the server
// (requireMerchant / requireAdmin), not here.
const isProtectedRoute = createRouteMatcher([
  "/:locale/m(.*)",
  "/:locale/admin(.*)",
  "/:locale/onboarding(.*)",
  "/:locale/auth-callback(.*)",
  "/:locale/pedidos(.*)",
  "/:locale/favoritos(.*)",
  "/:locale/perfil(.*)",
  "/:locale/notificaciones(.*)",
  "/:locale/bolsa/:id/reservar(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) await auth.protect();

  // API routes (crons, uploads) authenticate themselves and have no locale
  if (req.nextUrl.pathname.startsWith("/api")) return;

  return handleI18nRouting(req);
});

export const config = {
  // everything except Next internals and static files
  matcher: ["/((?!_next|.*\\..*).*)", "/(api|trpc)(.*)"],
};
