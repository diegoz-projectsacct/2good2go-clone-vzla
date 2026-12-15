# PLAN: Sobrify, a surplus-food marketplace for Venezuela

Status: **draft, waiting for approval**. No app code has been written yet.
Reference repo: `../too-good-to-go/cleancloud` (patterns only, not its domain).

---

## 0. Decisions and deviations from the prompt (please confirm)

| # | Topic | Prompt says | Plan | Why |
|---|---|---|---|---|
| D1 | Location | `./{{brand}}-app/` next to cleancloud | Build in this repo (`2good2go-clone-vzla`) | It's the repo you set up for this, with the right GitHub account |
| D2 | Brand | `{{BRAND}}` | **Sobrify**, set once as `name` in `src/config/site.ts` | "2good2go" is too close to "Too Good To Go" to use as the public brand. It's fine as a private repo name |
| D3 | `User.kind` | `CUSTOMER \| MERCHANT_USER` | **Drop it.** Every user can be a customer. Merchant access comes only from `Membership` | A shop owner also buys bags, and a stored "kind" drifts out of sync with memberships |
| D4 | Crons | Vercel Cron every minute / hourly | Order rules are enforced **when data is read or written**, so they never depend on the cron. Crons only clean up (see §6). On the Vercel Hobby plan, crons run once a day at most, so either use **Vercel Pro** or an external pinger (cron-job.org / GitHub Actions) calling the same `/api/cron/*` routes with `CRON_SECRET` | Hobby can't run a cron every minute |
| D5 | One-off "extra" bags | `@@unique([templateId, date])` | `BagDrop.templateId` is nullable. The drop **copies** title, price and value from the template (a snapshot). An extra drop has `templateId = null` | So an extra bag can coexist with the template's drop for that day, and editing a template doesn't change drops that are already live |
| D6 | Reused-reference check | `@@unique([storeId, bankCode, reference])` | A partial unique index written in raw SQL (`WHERE status <> 'REJECTED'`), with `storeId` copied onto `PaymentProof` | If the merchant rejects by mistake, the customer can resubmit the same real reference |
| D7 | Exchange rate date | "rate for the day" | `ExchangeRate.effectiveDate` (BCV publishes the next business day's rate in the afternoon). The current rate is a MANUAL row for today if there is one, otherwise the latest BCV row with `effectiveDate ≤ today` (Caracas) | Matches how BCV actually publishes |
| D8 | BCV fetch | `BcvProvider` | Same, but `BCV_RATE_URL` can point at a mirror or another source, and failures fall back to the last rate | bcv.org.ve often has TLS problems and sometimes blocks IPs outside Venezuela, and Vercel runs abroad |
| D9 | Screenshots | Vercel Blob | Same interface. Paths are random and unguessable, and screenshots are only linked from pages behind a login. If a Blob store with **private** access is available, use it | Payment screenshots contain personal data |
| D10 | PWA | service worker | **Serwist** (`@serwist/next`, which supports Next 14) rather than a hand-written SW | Precaching, runtime caching and the offline order page with less custom code |
| D11 | Timeouts | the 15-min rule | Each order stores `payBy` and `pickupDeadline`. Expiry is checked whenever an order is read, and `inventory.reserve` sweeps expired reservations **for that drop** in the same transaction | Stock is never stuck waiting for a cron |

### Gaps in the spec, with my proposed rule (please confirm)
- **G1 – The merchant never reviews a submitted payment.** The order stays PAYMENT_SUBMITTED and shows in red in "Pagos por verificar". When the pickup window ends, the customer can open a `Dispute` and the admin sees it. It never expires automatically, because the customer may already have paid.
- **G2 – The store cancels the drop.** RESERVED (unpaid) → CANCELLED_BY_STORE, which is final. PAYMENT_SUBMITTED, PAYMENT_REJECTED with a proof, or PAID → CANCELLED_BY_STORE → REFUND_PENDING, then REFUNDED. (The arrow `CANCELLED_BY_STORE ──▶ REFUND_PENDING` is automatic, in the same transaction.)
- **G3 – The customer cancels.** Only while RESERVED (nothing paid yet) → CANCELLED, and the stock is released.
- **G4 – USD cash.** No 15-minute payment timer. The order stays RESERVED until pickup: the merchant confirms "cobrado en efectivo", which moves it to PAID and then COLLECTED in one action. If nobody shows up, it goes RESERVED → NO_SHOW at window end + 30 min.
- **G5 – Stock after NO_SHOW.** Moves from reserved to sold (the food was set aside), but it's **not** billed in the commission (only COLLECTED is).
- **G6 – Trust score.** −10 for a rejected payment, −20 for a no-show, +2 for a collected order (capped at 100). Block when a user has **3 or more rejections in 30 days** or a score ≤ 40. Admins can unblock.

---

## 1. Stack (pinned)

Next.js 14.2 (App Router) · React 18 · TS 5 strict · pnpm · Clerk `@clerk/nextjs` v5 · Prisma 5 + Neon · Zod 3 · next-intl v3 (`es` default, `en`) · Tailwind 3 + shadcn/ui · lucide-react · sonner · cva · tailwind-merge · react-map-gl + mapbox-gl (lazy-loaded) · date-fns v4 + date-fns-tz · Vercel Blob · Resend · qrcode (pickup QR) · a QR scanner (`@zxing/browser` or `BarcodeDetector`, lazy-loaded) · Serwist · Vitest · ESLint.
**Not used:** GSAP, Lottie, react-spring, Redsys, QZ, Verifactu, googleapis.

Everything uses one time zone, `TZ = "America/Caracas"` (UTC−4, no DST), set explicitly in `src/lib/time.ts`. That includes next-intl's `timeZone`; cleancloud hard-coded Europe/Madrid.

---

## 2. Folder structure

```
2good2go-clone-vzla/
├── prisma/  schema.prisma · migrations/ · seed.ts
├── public/  icons/ · manifest.webmanifest
├── vercel.json                     # crons
├── vitest.config.ts
└── src/
    ├── middleware.ts               # clerkMiddleware + next-intl
    ├── sw.ts                       # Serwist service worker
    ├── i18n/ routing.ts request.ts
    ├── translations/ es.json en.json
    ├── config/ site.ts nav.ts (merchant + admin sidebars)
    ├── app/
    │   ├── [locale]/ …             # see route map §4
    │   └── api/
    │       ├── cron/{order-timeouts,daily-drops,rates,notifications,commissions}/route.ts
    │       ├── upload/route.ts     # Vercel Blob client-upload token (auth'd)
    │       └── webhooks/clerk/route.ts (optional: user.updated/deleted)
    ├── components/
    │   ├── ui/                     # shadcn
    │   ├── shell/                  # ActionForm, ActionButton, PageHeader, Panel, LiveSearch,
    │   │                           # UrlSelect, Pagination, FeatureOff, AppShell (merchant/admin)
    │   ├── customer/               # BagCard, PriceTag, Countdown, PickupCode, BottomNav, ZonePicker
    │   ├── merchant/               # QtyStepper, PaymentReviewCard, CodeValidator, QrScanner
    │   └── map/                    # LazyMap (dynamic import, ssr:false)
    └── lib/                        # framework-free where possible, unit-tested
        ├── db.ts action.ts auth.ts features.ts time.ts money.ts
        ├── order-status.ts         # state machine
        ├── orders.ts               # reserve / submitProof / approve / reject / collect / cancel
        ├── inventory.ts            # conditional UPDATE reserve/release/sell
        ├── pickup-code.ts  order-code.ts  trust.ts  geo.ts (haversine SQL)
        ├── drops.ts                # template → drop generation, extra drops
        ├── rates/ index.ts provider.ts bcv.ts manual.ts
        ├── payments/ verifier.ts manual.ts
        ├── notifications/ queue.ts sender.ts email.ts in-app.ts whatsapp.ts push.ts templates.ts
        ├── commissions.ts  metrics.ts  audit.ts  storage.ts  email.ts  cron.ts (auth helper)
        └── __tests__/
```

---

## 3. Prisma schema (full first draft)

> **As built (Phase 2 migration)**, three changes from this draft: `User.imageUrl` is kept (Phase 1 already stores the Clerk avatar there); `Merchant.isDemo` marks seeded sample merchants, which are never presented as real partners; and `PushSubscription` gets a real `user` relation (cascade delete). Enums are written one value per line, as Prisma requires.

```prisma
generator client { provider = "prisma-client-js" }

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

// ═══ Identity ═══════════════════════════════════════════════════════
model User {
  id              String    @id @default(uuid())
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  clerkId         String    @unique
  email           String    @unique
  name            String?
  phone           String?   // E.164, +58…
  cedula          String?   // V-12345678
  locale          String    @default("es")
  homeZoneId      String?
  isPlatformAdmin Boolean   @default(false) // synced from PLATFORM_ADMIN_EMAILS on each visit
  trustScore      Int       @default(100)
  blockedAt       DateTime?
  blockedReason   String?
  homeZone        Zone?        @relation(fields: [homeZoneId], references: [id], onDelete: SetNull)
  memberships     Membership[]
  orders          Order[]      @relation("CustomerOrders")
  favorites       Favorite[]
  reviews         Review[]
  notifications   Notification[]
  orderEvents     OrderEvent[]
  reviewedProofs  PaymentProof[] @relation("ProofReviewer")
  disputesOpened  Dispute[]   @relation("DisputeOpener")
  disputesResolved Dispute[]  @relation("DisputeResolver")
  ratesCreated    ExchangeRate[]
  auditLogs       AuditLog[]
}

enum MerchantStatus { PENDING_REVIEW ACTIVE SUSPENDED }
enum MerchantRole   { OWNER MANAGER STAFF }

model Merchant {
  id             String         @id @default(uuid())
  createdAt      DateTime       @default(now())
  updatedAt      DateTime       @updatedAt
  slug           String         @unique // /m/[org]
  legalName      String
  tradeName      String
  rif            String         // J-12345678-9
  contactPhone   String?        // WhatsApp for onboarding contact
  status         MerchantStatus @default(PENDING_REVIEW)
  reviewNote     String?
  approvedAt     DateTime?
  features       Json?          // { zelle: true, usdCash: false }; missing = default from features.ts
  feePerBagUsd   Decimal        @default(0) @db.Decimal(10, 2)
  feeWaivedUntil DateTime?
  logoUrl        String?
  memberships    Membership[]
  invitations    Invitation[]
  stores         Store[]
  orders         Order[]
  statements     CommissionStatement[]

  @@index([status])
}

model Membership {
  id         String       @id @default(uuid())
  createdAt  DateTime     @default(now())
  role       MerchantRole @default(STAFF)
  userId     String
  merchantId String
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  merchant   Merchant @relation(fields: [merchantId], references: [id], onDelete: Cascade)

  @@unique([userId, merchantId])
}

enum InvitationStatus { PENDING ACCEPTED REVOKED EXPIRED }

model Invitation {
  id         String           @id @default(uuid())
  createdAt  DateTime         @default(now())
  merchantId String
  email      String
  role       MerchantRole     @default(STAFF)
  tokenHash  String           @unique
  status     InvitationStatus @default(PENDING)
  expiresAt  DateTime
  merchant   Merchant @relation(fields: [merchantId], references: [id], onDelete: Cascade)

  @@index([merchantId, status])
}

// ═══ Places ═════════════════════════════════════════════════════════
model Zone {
  id        String   @id @default(uuid())
  city      String   // "Caracas"
  name      String   // "Chacao"
  slug      String
  centerLat Decimal  @db.Decimal(9, 6)
  centerLng Decimal  @db.Decimal(9, 6)
  active    Boolean  @default(true)
  sortOrder Int      @default(0)
  stores    Store[]
  users     User[]

  @@unique([city, slug])
}

enum StoreCategory { BAKERY CAFE RESTAURANT GROCERY BODEGON SUPERMARKET DESSERTS OTHER }

model Store {
  id                 String          @id @default(uuid())
  createdAt          DateTime        @default(now())
  updatedAt          DateTime        @updatedAt
  merchantId         String
  zoneId             String
  slug               String          @unique // /tienda/[slug]
  name               String
  address            String
  lat                Decimal         @db.Decimal(9, 6)
  lng                Decimal         @db.Decimal(9, 6)
  phone              String?
  photoUrl           String?
  categories         StoreCategory[]
  active             Boolean         @default(true)
  pickupInstructions String?
  // Pago Móvil (shown at checkout; customer pays the store directly)
  pmBankCode         String?         // "0102", "0134"… (list in src/lib/payments/banks.ts)
  pmPhone            String?
  pmIdDocument       String?         // V-/J- number
  zelleEmail         String?
  zelleName          String?
  acceptsUsdCash     Boolean         @default(false)
  ratingAvg          Decimal         @default(0) @db.Decimal(3, 2) // denormalised, updated on review
  ratingCount        Int             @default(0)
  merchant           Merchant @relation(fields: [merchantId], references: [id], onDelete: Cascade)
  zone               Zone     @relation(fields: [zoneId], references: [id])
  templates          BagTemplate[]
  drops              BagDrop[]
  orders             Order[]
  reviews            Review[]
  favorites          Favorite[]
  paymentProofs      PaymentProof[]

  @@index([zoneId, active])
  @@index([merchantId])
}

// ═══ Bags & inventory ═══════════════════════════════════════════════
enum DietaryTag { VEGETARIAN VEGAN GLUTEN_FREE LACTOSE_FREE HALAL KOSHER }

model BagTemplate {
  id                String        @id @default(uuid())
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt
  storeId           String
  title             String
  description       String?
  category          StoreCategory
  priceUsd          Decimal       @db.Decimal(10, 2)
  estimatedValueUsd Decimal       @db.Decimal(10, 2) // zod: ≥ 2 × priceUsd
  defaultDailyQty   Int
  daysOfWeek        Int[]         // 0 = Sunday … 6 = Saturday (Caracas)
  pickupStart       String        // "HH:mm" Caracas
  pickupEnd         String        // "HH:mm" Caracas, > pickupStart (no overnight)
  dietaryTags       DietaryTag[]
  allergenNote      String?
  photoUrl          String?
  active            Boolean       @default(true)
  store             Store    @relation(fields: [storeId], references: [id], onDelete: Cascade)
  drops             BagDrop[]

  @@index([storeId, active])
}

enum DropStatus { SCHEDULED LIVE SOLD_OUT CLOSED CANCELLED }

model BagDrop {
  id                String       @id @default(uuid())
  createdAt         DateTime     @default(now())
  updatedAt         DateTime     @updatedAt
  templateId        String?      // null = one-off "bolsa extra"
  storeId           String
  date              DateTime     @db.Date // Caracas calendar date
  // snapshot from the template (D5)
  title             String
  description       String?
  category          StoreCategory
  priceUsd          Decimal      @db.Decimal(10, 2)
  estimatedValueUsd Decimal      @db.Decimal(10, 2)
  dietaryTags       DietaryTag[]
  allergenNote      String?
  photoUrl          String?
  pickupStartAt     DateTime     // absolute UTC
  pickupEndAt       DateTime
  quantity          Int
  reservedCount     Int          @default(0) // RESERVED / PAYMENT_* / PAID
  soldCount         Int          @default(0) // COLLECTED + NO_SHOW
  status            DropStatus   @default(SCHEDULED)
  cancelledReason   String?
  template          BagTemplate? @relation(fields: [templateId], references: [id], onDelete: SetNull)
  store             Store        @relation(fields: [storeId], references: [id], onDelete: Cascade)
  orders            Order[]

  @@unique([templateId, date])
  @@index([storeId, date, status])
  @@index([status, pickupEndAt])
}
// raw SQL in the migration: CHECK ("reservedCount" >= 0 AND "soldCount" >= 0
//                                  AND "reservedCount" + "soldCount" <= "quantity")

// ═══ Orders & payments ══════════════════════════════════════════════
enum OrderStatus {
  RESERVED
  PAYMENT_SUBMITTED
  PAYMENT_REJECTED
  PAID
  COLLECTED
  EXPIRED
  CANCELLED
  NO_SHOW
  CANCELLED_BY_STORE
  REFUND_PENDING
  REFUNDED
}
enum PaymentMethod { PAGO_MOVIL ZELLE USD_CASH }
enum ActorType     { CUSTOMER MERCHANT ADMIN SYSTEM }

model Order {
  id                   String        @id @default(uuid())
  createdAt            DateTime      @default(now())
  updatedAt            DateTime      @updatedAt
  code                 String        @unique // "K7M4-Q2XH" (order-code.ts)
  customerId           String
  merchantId           String        // denormalised for tenant filtering
  storeId              String
  dropId               String
  qty                  Int           // 1..2
  unitPriceUsd         Decimal       @db.Decimal(10, 2)
  totalUsd             Decimal       @db.Decimal(10, 2)
  exchangeRateId       String
  rateSnapshot         Decimal       @db.Decimal(20, 8)
  totalVes             Decimal       @db.Decimal(14, 2)
  paymentMethod        PaymentMethod
  status               OrderStatus   @default(RESERVED)
  payBy                DateTime?     // reservation / resubmit deadline (null for USD_CASH)
  resubmitCount        Int           @default(0) // max 1
  pickupCode           String        // 6 chars, no 0/O/1/I/L
  paidAt               DateTime?
  collectedAt          DateTime?
  cancelledReason      String?
  refundReference      String?
  customer             User          @relation("CustomerOrders", fields: [customerId], references: [id])
  merchant             Merchant      @relation(fields: [merchantId], references: [id])
  store                Store         @relation(fields: [storeId], references: [id])
  drop                 BagDrop       @relation(fields: [dropId], references: [id])
  exchangeRate         ExchangeRate  @relation(fields: [exchangeRateId], references: [id])
  events               OrderEvent[]
  proofs               PaymentProof[]
  review               Review?
  dispute              Dispute?

  @@unique([dropId, pickupCode])
  @@index([customerId, createdAt])
  @@index([storeId, status])
  @@index([merchantId, status, createdAt])
  @@index([status, payBy])
}

model OrderEvent {
  id          String       @id @default(uuid())
  createdAt   DateTime     @default(now())
  orderId     String
  from        OrderStatus?
  to          OrderStatus
  actorUserId String?
  actorType   ActorType
  note        String?
  order       Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
  actor       User? @relation(fields: [actorUserId], references: [id], onDelete: SetNull)

  @@index([orderId, createdAt])
}

enum ProofStatus { SUBMITTED APPROVED REJECTED }

model PaymentProof {
  id              String        @id @default(uuid())
  createdAt       DateTime      @default(now())
  orderId         String
  storeId         String        // denormalised for the uniqueness check (D6)
  method          PaymentMethod
  bankCode        String?       // Pago Móvil issuing bank
  payerPhone      String?
  payerIdDocument String?
  payerName       String?       // Zelle
  reference       String        // ≥ 4 digits (Pago Móvil)
  amountVes       Decimal?      @db.Decimal(14, 2)
  amountUsd       Decimal?      @db.Decimal(10, 2) // Zelle
  screenshotUrl   String?
  status          ProofStatus   @default(SUBMITTED)
  reviewedById    String?
  reviewedAt      DateTime?
  rejectReason    String?
  order           Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
  store           Store @relation(fields: [storeId], references: [id])
  reviewedBy      User? @relation("ProofReviewer", fields: [reviewedById], references: [id], onDelete: SetNull)

  @@index([storeId, status, createdAt])
}
// raw SQL: CREATE UNIQUE INDEX "PaymentProof_store_bank_ref_live"
//   ON "PaymentProof" ("storeId", COALESCE("bankCode", ''), "reference") WHERE "status" <> 'REJECTED';

// ═══ Exchange rate ══════════════════════════════════════════════════
enum RateSource { BCV MANUAL }

model ExchangeRate {
  id            String     @id @default(uuid())
  effectiveDate DateTime   @db.Date
  source        RateSource
  usdToVes      Decimal    @db.Decimal(20, 8)
  fetchedAt     DateTime   @default(now())
  createdById   String?
  note          String?
  createdBy     User?   @relation(fields: [createdById], references: [id], onDelete: SetNull)
  orders        Order[]

  @@index([effectiveDate, source, fetchedAt])
}

// ═══ Social ═════════════════════════════════════════════════════════
enum ReviewTag { GOOD_VALUE FRESH FRIENDLY GREAT_VARIETY QUICK_PICKUP GENEROUS }

model Review {
  id         String      @id @default(uuid())
  createdAt  DateTime    @default(now())
  orderId    String      @unique
  customerId String
  storeId    String
  stars      Int         // 1..5 (CHECK in SQL)
  tags       ReviewTag[]
  comment    String?
  hiddenAt   DateTime?
  order      Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
  customer   User  @relation(fields: [customerId], references: [id], onDelete: Cascade)
  store      Store @relation(fields: [storeId], references: [id], onDelete: Cascade)

  @@index([storeId, createdAt])
}

model Favorite {
  id        String   @id @default(uuid())
  createdAt DateTime @default(now())
  userId    String
  storeId   String
  notify    Boolean  @default(true)
  user      User  @relation(fields: [userId], references: [id], onDelete: Cascade)
  store     Store @relation(fields: [storeId], references: [id], onDelete: Cascade)

  @@unique([userId, storeId])
  @@index([storeId])
}

// ═══ Notifications ══════════════════════════════════════════════════
enum NotificationChannel { EMAIL PUSH WHATSAPP IN_APP }
enum NotificationStatus  { QUEUED SENT FAILED SKIPPED }

model Notification {
  id          String              @id @default(uuid())
  createdAt   DateTime            @default(now())
  userId      String
  channel     NotificationChannel
  template    String              // key in notifications/templates.ts
  payload     Json
  dedupeKey   String?             @unique // "pickup-reminder:<orderId>" so crons are idempotent
  status      NotificationStatus  @default(QUEUED)
  attempts    Int                 @default(0)
  nextAttemptAt DateTime          @default(now())
  lastError   String?
  sentAt      DateTime?
  readAt      DateTime?           // IN_APP
  user        User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([status, nextAttemptAt])
  @@index([userId, channel, readAt])
}

model PushSubscription {
  id        String   @id @default(uuid())
  createdAt DateTime @default(now())
  userId    String
  endpoint  String   @unique
  p256dh    String
  auth      String
}

// ═══ Money owed to the platform ═════════════════════════════════════
enum StatementStatus { DRAFT ISSUED PAID WAIVED }

model CommissionStatement {
  id               String          @id @default(uuid())
  createdAt        DateTime        @default(now())
  merchantId       String
  periodStart      DateTime        @db.Date
  periodEnd        DateTime        @db.Date
  bagsCount        Int
  feePerBagUsd     Decimal         @db.Decimal(10, 2) // snapshot
  feeUsd           Decimal         @db.Decimal(10, 2)
  status           StatementStatus @default(DRAFT)
  paidAt           DateTime?
  paymentReference String?
  merchant         Merchant @relation(fields: [merchantId], references: [id], onDelete: Cascade)

  @@unique([merchantId, periodStart])
}

// ═══ Support ════════════════════════════════════════════════════════
enum DisputeStatus { OPEN RESOLVED_FOR_CUSTOMER RESOLVED_FOR_MERCHANT DISMISSED }

model Dispute {
  id           String        @id @default(uuid())
  createdAt    DateTime      @default(now())
  orderId      String        @unique
  openedById   String
  reason       String
  status       DisputeStatus @default(OPEN)
  resolution   String?
  resolvedById String?
  resolvedAt   DateTime?
  order        Order @relation(fields: [orderId], references: [id], onDelete: Cascade)
  openedBy     User  @relation("DisputeOpener", fields: [openedById], references: [id])
  resolvedBy   User? @relation("DisputeResolver", fields: [resolvedById], references: [id])

  @@index([status, createdAt])
}

model AuditLog {
  id         String   @id @default(uuid())
  createdAt  DateTime @default(now())
  actorId    String?
  action     String   // "merchant.approve", "rate.manual", "user.block"…
  targetType String
  targetId   String
  data       Json?
  actor      User? @relation(fields: [actorId], references: [id], onDelete: SetNull)

  @@index([targetType, targetId])
  @@index([createdAt])
}
```

---

## 4. Route map

All pages live under `src/app/[locale]/`. Locales are `es` (default) and `en`. Path segments are in Spanish for both locales, to keep things simple.

### Customer (mobile-first, bottom nav)
| Route | Access | Purpose |
|---|---|---|
| `/` | public | Landing page, with a "¿Tienes un negocio? Regístralo" CTA |
| `/explorar` | public | Bag list with zone picker, filters and sort in the URL (`?zona=&cat=&dia=hoy&desde=&hasta=&max=&dieta=&orden=`). A "Ver mapa" toggle lazy-loads Mapbox |
| `/tienda/[slug]` | public | Store details, today's and tomorrow's drops, reviews, favourite button |
| `/bolsa/[dropId]` | public | Bag detail. Tapping "Reservar" asks for sign-in |
| `/bolsa/[dropId]/reservar` | signed in | Step 1: qty (1–2), payment method, confirm. This creates the order |
| `/pedidos` | signed in | Mis pedidos (active first) |
| `/pedidos/[code]` | owner | Step 2: pay (Pago Móvil details, countdown, proof form). Step 3: pickup code + QR, timeline, "Cómo llegar". Cached for offline use |
| `/pedidos/[code]/resena` | owner, COLLECTED | Rating |
| `/favoritos` | signed in | Saved stores and their notify toggle |
| `/perfil` | signed in | Name, phone, cédula, zone, language |
| `/notificaciones` | signed in | In-app inbox |
| `/sign-in`, `/sign-up`, `/auth-callback` | public | Clerk (custom pages) |

### Merchant (`/m/[org]`, sidebar on desktop and bottom bar on phone)
| Route | Roles | Purpose |
|---|---|---|
| `/onboarding/merchant` | signed in | 4-step wizard → PENDING_REVIEW |
| `/m/[org]` (Hoy) | all | Today's drops with qty steppers, pause/cancel, payment queue preview, upcoming pickups, code input + QR scan |
| `/m/[org]/bolsas` · `/nueva` · `/[id]` | OWNER, MANAGER | Template CRUD, "Publicar bolsa extra ahora" |
| `/m/[org]/pedidos` · `/[code]` | all | List filtered in the URL; order page with the timeline and allowed actions |
| `/m/[org]/pagos` | all | "Pagos por verificar" queue, then history |
| `/m/[org]/tiendas` · `/nueva` · `/[id]` | OWNER, MANAGER | Store details, map pin, payment details, photos |
| `/m/[org]/ganancias` | OWNER, MANAGER | Sales in USD/VES and commission statements |
| `/m/[org]/equipo` | OWNER | Invitations and roles |
| `/m/[org]/ajustes` | OWNER | Business details and features (Zelle, USD cash) |
| `/invitacion/[token]` | signed in | Accept an invite |

A merchant in PENDING_REVIEW can use Bolsas and Tiendas, but nothing is visible to customers until it's ACTIVE.

### Admin (`/admin`, platform admins only)
`/admin` (metrics) · `/admin/comercios` (+ `/[id]`) · `/admin/zonas` · `/admin/tasa` · `/admin/disputas` · `/admin/comisiones` · `/admin/usuarios` · `/admin/tiendas-alerta` · `/admin/auditoria`

### API
| Route | Auth | Schedule (UTC) |
|---|---|---|
| `POST /api/upload` | signed in | Vercel Blob client-upload token (images only, ≤ 1 MB) |
| `GET /api/cron/order-timeouts` | `CRON_SECRET` | `* * * * *` (EXPIRED, CANCELLED after a rejection, NO_SHOW, pay reminders) |
| `GET /api/cron/daily-drops` | `CRON_SECRET` | `0 9 * * *` (05:00 Caracas): creates drops. Also opens SCHEDULED→LIVE and closes LIVE→CLOSED, so it also runs from `order-timeouts` |
| `GET /api/cron/rates` | `CRON_SECRET` | `0 12-23 * * 1-5` (hourly, 08:00–19:00 Caracas, weekdays) |
| `GET /api/cron/notifications` | `CRON_SECRET` | `* * * * *` |
| `GET /api/cron/commissions` | `CRON_SECRET` | `0 10 1 * *` (1st of the month, previous month) |

Every cron is **idempotent**, so running it twice changes nothing: unique keys on drops, statements and notification `dedupeKey`, and guarded `UPDATE … WHERE status = …`.

---

## 5. Order state machine (`src/lib/order-status.ts`)

```ts
const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  RESERVED:           ["PAYMENT_SUBMITTED", "PAID" /* USD_CASH only */, "EXPIRED", "CANCELLED",
                       "CANCELLED_BY_STORE", "NO_SHOW" /* USD_CASH only */],
  PAYMENT_SUBMITTED:  ["PAID", "PAYMENT_REJECTED", "CANCELLED_BY_STORE"],
  PAYMENT_REJECTED:   ["PAYMENT_SUBMITTED" /* resubmitCount < 1 */, "CANCELLED", "CANCELLED_BY_STORE"],
  PAID:               ["COLLECTED", "NO_SHOW", "CANCELLED_BY_STORE"],
  CANCELLED_BY_STORE: ["REFUND_PENDING"],
  REFUND_PENDING:     ["REFUNDED"],
  COLLECTED: [], EXPIRED: [], CANCELLED: [], NO_SHOW: [], REFUNDED: [],
};
```

`transition(order, to, actor, ctx)` checks the table, then the **guards**, then writes `OrderEvent` and the stock change in one `$transaction`. Anything not allowed throws `InvalidTransitionError`.

| From → To | Who | Guard | Stock | Side effects |
|---|---|---|---|---|
| — → RESERVED | customer | drop LIVE; `now < pickupEndAt − 15 min`; user not blocked; < 2 active orders; qty ≤ 2; method enabled for store | `reserve(qty)` (conditional UPDATE) | rate + VES fixed; `payBy = now + 15 min` (not for cash); pickupCode |
| RESERVED → PAYMENT_SUBMITTED | customer | `now ≤ payBy`; method ≠ USD_CASH; reference not reused | — | proof row; notify merchant |
| PAYMENT_SUBMITTED → PAID | merchant (any role) | proof SUBMITTED | — | proof APPROVED, `paidAt`; notify customer |
| PAYMENT_SUBMITTED → PAYMENT_REJECTED | merchant | reason required | — | proof REJECTED; `payBy = now + 15 min`; trust −10, maybe block; notify |
| PAYMENT_REJECTED → PAYMENT_SUBMITTED | customer | `resubmitCount = 0`, `now ≤ payBy` | — | resubmitCount = 1 |
| RESERVED → EXPIRED | system | `now > payBy` | `release(qty)` | notify |
| PAYMENT_REJECTED → CANCELLED | system / customer | `now > payBy` or resubmit used | `release(qty)` | — |
| RESERVED → CANCELLED | customer | nothing paid | `release(qty)` | — |
| RESERVED → PAID | merchant | USD_CASH, at pickup | — | immediately followed by → COLLECTED |
| PAID → COLLECTED | merchant | code matches; `pickupStartAt − 30 min ≤ now ≤ pickupEndAt + 30 min` | `reserved→sold` | trust +2; ask for review |
| PAID / RESERVED(cash) → NO_SHOW | system | `now > pickupEndAt + 30 min` | `reserved→sold` | trust −20 |
| * → CANCELLED_BY_STORE → REFUND_PENDING | merchant (drop cancel) | — | `release(qty)` | REFUND_PENDING only if a proof was submitted (G2) |
| REFUND_PENDING → REFUNDED | merchant | refund reference | — | notify |

**Inventory (`inventory.ts`):**
```sql
-- reserve
UPDATE "BagDrop" SET "reservedCount" = "reservedCount" + $qty,
  "status" = CASE WHEN "reservedCount" + "soldCount" + $qty >= "quantity" THEN 'SOLD_OUT' ELSE "status" END
WHERE id = $id AND status = 'LIVE' AND "reservedCount" + "soldCount" + $qty <= "quantity"
  AND now() < "pickupEndAt" - interval '15 minutes';
-- rowCount = 0 → "Ya no quedan bolsas"
-- release: reservedCount − qty, SOLD_OUT → LIVE if still before the cut-off
-- sell:    reservedCount − qty, soldCount + qty
```
The rule is `reserved + sold ≤ quantity`, and it's also a DB `CHECK`. When the merchant lowers the quantity on the stepper, the conditional UPDATE refuses to go below `reserved + sold`.

**Drop lifecycle:** SCHEDULED → LIVE (when the daily cron creates the drop, or immediately for an extra drop) → SOLD_OUT ⇄ LIVE → CLOSED (at `pickupEndAt − 15 min`) / CANCELLED (by the merchant, which cascades to the orders).

---

## 6. Other core libs

- **`money.ts`**: everything is a Prisma `Decimal` (decimal.js), with no floats. `usdToVes(usd, rate)` rounds half-up to 2 dp. `formatUsd` gives `$3,50` and `formatVes` gives `Bs. 1.234,56`, both with es-VE separators, hand-formatted because `Intl`'s VES symbol varies by runtime. `PriceTag` renders `"$3,50 · Bs. 1.234,56"`.
- **`rates/`**: `RateProvider { fetch(): Promise<{effectiveDate, usdToVes}> }`. `BcvProvider` has a 8 s timeout and 3 retries with backoff, and parses the USD figure from the BCV page. `getCurrentRate(date)` returns `{rate, stale}`, where `stale` means older than 36 h, which shows a banner to merchants and admins. If there's no rate at all, reservations are blocked with a clear message.
- **`pickup-code.ts`**: 6 characters from `ABCDEFGHJKMNPQRSTUVWXYZ23456789` using `crypto.randomInt`, retried if it collides within the same drop. **`order-code.ts`**: 8 characters from the same alphabet, shown as `XXXX-XXXX`.
- **`payments/`**: `PaymentVerifier { verify(proof, order): Promise<"auto-approve" | "manual" | {reject: string}> }`. `ManualVerifier` always returns `"manual"`. A list of bank codes for Pago Móvil.
- **`geo.ts`**: haversine computed in SQL with `$queryRaw` for the "distancia" sort, using the user's location (browser geolocation) or the centre of their zone.
- **`drops.ts`**: `generateDropsFor(date)` takes active templates for active stores of ACTIVE merchants whose `daysOfWeek` includes the Caracas weekday, and uses `createMany … skipDuplicates`. Window timestamps come from `fromZonedTime(date + "HH:mm", TZ)`.
- **`trust.ts`**: score changes and the auto-block rule (G6).
- **`notifications/`**: `Sender` per channel. EMAIL (Resend) and IN_APP are real. WHATSAPP and PUSH are no-ops when their env vars are missing, and are marked SKIPPED. Retries back off at 1, 5 and 30 min, and give up as FAILED after 3 attempts.
- **`auth.ts`**: `getDbUser` (mirrors the Clerk user, as cleancloud does, and syncs `isPlatformAdmin`), `requireUser`, `requireCustomer` (redirects if blocked), `requireMerchant(slug)`, `requireAdmin`, `assertRole`, `MANAGERS = [OWNER, MANAGER]`, `ALL_ROLES`.
- **`features.ts`**: per-merchant `{ zelle: false, usdCash: false, extraDrops: true }`. A missing key takes the default from this file (missing means on, except the payment methods, which are off until enabled).

---

## 7. Tests (Vitest)

- `order-status.test.ts`: every allowed transition passes, every other pair throws, and the guards work (cash-only paths, resubmit limit).
- `money.test.ts`: rounding half-up, VES conversion, es-VE formatting, and no float drift over 1,000 conversions.
- `inventory.test.ts`: **a test against a real Postgres database**. It fires 50 reservations at once against a drop with quantity 10 and expects exactly 10 to succeed. It needs `DATABASE_URL_TEST` (a Neon branch) and is skipped with a warning if that's not set.
- `rates.test.ts`: the BCV parser on saved HTML; fallback to the last rate; the stale flag after 36 h; a MANUAL rate wins.
- `pickup-code.test.ts`, `drops.test.ts` (day of week and window maths in Caracas time, including when the server runs in UTC), `trust.test.ts`, `commissions.test.ts` (waiver, idempotency).

---

## 8. Phases

The phases are the same as the prompt's §12. I stop after each one with a summary and test steps.
1. Scaffold · 2. Schema + lib core + seed · 3. Merchant onboarding + console + daily-drops cron · 4. Customer flow + timeouts cron · 5. Pickup validation, reviews, favourites · 6. Admin + commissions · 7. Notifications · 8. PWA, performance, polish.

---

## 9. What I need from you

| When | What |
|---|---|
| Phase 1 | **Clerk:** a new application. Turn on Email (verification code) + Google. I need `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` |
| Phase 1 | **Neon:** a new project (region `aws-us-east-1` is closest to Caracas). I need the pooled `DATABASE_URL`, the direct `DIRECT_URL`, and optionally a `test` branch for `DATABASE_URL_TEST` |
| Phase 1 | Your email for `PLATFORM_ADMIN_EMAILS` |
| Phase 3 | **Mapbox** public token |
| Phase 4 | **Vercel** project + Blob store (`BLOB_READ_WRITE_TOKEN`), and the choice of Pro or an external cron (D4) |
| Phase 7 | **Resend** API key + a verified sending domain |
| Anytime | ~~The brand name (D2)~~ decided: Sobrify |

You put the secrets in `.env.local` yourself. I'll only create `.env.example`, which holds variable names and no values.
