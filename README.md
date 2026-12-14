# 2good2go-clone-vzla ({{BRAND}})

A marketplace where Venezuelan food businesses sell their same-day surplus as low-cost mystery bags ("bolsas sorpresa"), reserved and paid in the app and collected in person.

- **Plan:** [`PLAN.md`](./PLAN.md) has the schema, routes, state machine and phases.
- **Stack:** Next.js 14.2 (App Router) · Clerk v5 · Prisma 5 + Neon · next-intl v3 (`es` default, `en`) · Tailwind 3 + shadcn/ui · Zod · Vitest · Vercel.

## Setup

```bash
pnpm install
cp .env.example .env.local      # fill in Clerk + Neon (see below)
pnpm db:migrate                 # first run: name the migration "init"
pnpm dev                        # http://localhost:3000 → /es
```

Prisma reads `.env`, not `.env.local`. Either put `DATABASE_URL` and `DIRECT_URL` in `.env` too (it's git-ignored), or run with `pnpm dotenv -e .env.local -- prisma …`.

### Clerk
1. Create a new application. Sign-in options: **Email (verification code)** and **Google**.
2. Copy the publishable key and secret key into `.env.local`.
3. The sign-in and sign-up URLs are already set in `.env.example` (`/es/sign-in`, `/es/sign-up`, then `/es/auth-callback`).

### Neon
Create a project (region `aws-us-east-1`, the closest to Caracas). Use the **pooled** connection string for `DATABASE_URL` and the **direct** one for `DIRECT_URL`.

### Platform admin
Put your email in `PLATFORM_ADMIN_EMAILS` to open `/es/admin`. It's re-checked on every visit.

## Scripts

| Command | What |
|---|---|
| `pnpm dev` / `build` / `start` | Next.js |
| `pnpm typecheck` · `pnpm lint` · `pnpm test` | Checks (all must pass) |
| `pnpm db:migrate` · `db:deploy` · `db:seed` · `db:studio` | Prisma |

## Conventions

These are the same patterns as the cleancloud reference.
- Pages are server components that query Prisma directly.
- Changes go through server actions in an `actions.ts` next to each page: `runAction` → `requireMerchant` → `assertRole` → zod → logic in `src/lib`.
- The client calls actions through `<ActionForm>` / `<ActionButton>`.
- Every merchant query is filtered by `merchantId`.
- Every date rule uses `src/lib/time.ts` (America/Caracas), never the server's time zone.
- Money is always `Decimal`.
