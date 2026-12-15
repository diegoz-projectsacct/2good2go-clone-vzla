/**
 * Development seed: zones, demo merchants with one store each, bag templates, today's drops
 * and an exchange rate. Safe to re-run: everything is upserted by its natural key.
 *
 * The businesses are real places in Caracas, used as DEMO data only:
 *  - every merchant has isDemo = true and must never be presented as a real partner;
 *  - RIFs are placeholders, and there are no phone numbers or payment details;
 *  - coordinates are approximate (street/neighbourhood level), not exact pins.
 */
import { DropStatus, MerchantRole, PrismaClient, RateSource, StoreCategory, type DietaryTag } from "@prisma/client";
import { caracasDateKey, caracasDateTime, caracasWeekday } from "../src/lib/time";

const db = new PrismaClient();

const PLACEHOLDER_RIF = "J-00000000-0";
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6];
const MON_SAT = [1, 2, 3, 4, 5, 6];

const ZONES = [
  { slug: "chacao", name: "Chacao", centerLat: 10.496, centerLng: -66.853, sortOrder: 1 },
  { slug: "altamira", name: "Altamira", centerLat: 10.499, centerLng: -66.847, sortOrder: 2 },
  { slug: "las-mercedes", name: "Las Mercedes", centerLat: 10.482, centerLng: -66.862, sortOrder: 3 },
] as const;

type ZoneSlug = (typeof ZONES)[number]["slug"];

type Seed = {
  slug: string;
  name: string;
  zone: ZoneSlug;
  address: string;
  lat: number;
  lng: number;
  categories: StoreCategory[];
  acceptsUsdCash: boolean;
  pickupInstructions: string;
  bag: {
    title: string;
    description: string;
    category: StoreCategory;
    price: number;
    value: number; // ≥ 2 × price
    qty: number;
    days: number[];
    start: string;
    end: string;
    photo: string;
    dietary?: DietaryTag[];
    allergenNote?: string;
  };
};

const MERCHANTS: Seed[] = [
  {
    slug: "la-flor-de-altamira",
    name: "Panadería La Flor de Altamira",
    zone: "altamira",
    address: "Altamira, municipio Chacao, Caracas",
    lat: 10.4975,
    lng: -66.8485,
    categories: [StoreCategory.BAKERY],
    acceptsUsdCash: true,
    pickupInstructions: "Retira en caja mostrando tu código.",
    bag: {
      title: "Bolsa de panadería",
      description: "Cachitos, pan dulce y lo que quede de la vitrina del día.",
      category: StoreCategory.BAKERY,
      price: 3.5,
      value: 8,
      qty: 6,
      days: EVERY_DAY,
      start: "18:00",
      end: "19:30",
      photo: "/imgs/bags/panaderia.jpeg",
      allergenNote: "Contiene gluten, huevo y lácteos.",
    },
  },
  {
    slug: "rey-david-los-palos-grandes",
    name: "Panadería Rey David",
    zone: "altamira",
    address: "Av. Andrés Bello, Los Palos Grandes, Caracas",
    lat: 10.4995,
    lng: -66.8445,
    categories: [StoreCategory.BAKERY, StoreCategory.DESSERTS],
    acceptsUsdCash: true,
    pickupInstructions: "Pregunta en el mostrador de panadería.",
    bag: {
      title: "Pan del día y dulces",
      description: "Pan salado, golfeados y dulces de la vitrina.",
      category: StoreCategory.BAKERY,
      price: 3,
      value: 7,
      qty: 5,
      days: EVERY_DAY,
      start: "18:30",
      end: "20:00",
      photo: "/imgs/bags/panaderia.jpeg",
      dietary: ["VEGETARIAN"],
      allergenNote: "Contiene gluten, huevo y lácteos.",
    },
  },
  {
    slug: "quiero1cafe",
    name: "Quiero 1 Café",
    zone: "altamira",
    address: "3ra avenida de Los Palos Grandes, Caracas",
    lat: 10.5002,
    lng: -66.843,
    categories: [StoreCategory.CAFE],
    acceptsUsdCash: false,
    pickupInstructions: "Retira en la barra.",
    bag: {
      title: "Café y pastelería",
      description: "Pastelería del día y, si queda, café en grano o bebida fría.",
      category: StoreCategory.CAFE,
      price: 4,
      value: 9,
      qty: 4,
      days: MON_SAT,
      start: "17:00",
      end: "18:30",
      photo: "/imgs/bags/panaderia.jpeg",
      dietary: ["VEGETARIAN"],
    },
  },
  {
    slug: "oro-cafe",
    name: "Oro Café",
    zone: "chacao",
    address: "Plaza Juan Pablo II, Chacao, Caracas",
    lat: 10.495,
    lng: -66.854,
    categories: [StoreCategory.CAFE],
    acceptsUsdCash: true,
    pickupInstructions: "Es un kiosco: muestra tu código en la ventanilla.",
    bag: {
      title: "Merienda sorpresa",
      description: "Dulces y salados del día para acompañar el café.",
      category: StoreCategory.CAFE,
      price: 3,
      value: 6.5,
      qty: 4,
      days: MON_SAT,
      start: "16:30",
      end: "18:00",
      photo: "/imgs/bags/panaderia.jpeg",
      dietary: ["VEGETARIAN"],
    },
  },
  {
    slug: "carmelo-pizza",
    name: "Carmelo Pizza",
    zone: "chacao",
    address: "Chacao, Caracas",
    lat: 10.4958,
    lng: -66.852,
    categories: [StoreCategory.RESTAURANT],
    acceptsUsdCash: true,
    pickupInstructions: "Retira en el mostrador.",
    bag: {
      title: "Porciones del día",
      description: "Porciones de pizza que quedaron al final del servicio.",
      category: StoreCategory.RESTAURANT,
      price: 4,
      value: 9,
      qty: 6,
      days: EVERY_DAY,
      start: "21:00",
      end: "22:00",
      photo: "/imgs/bags/pizza.jpeg",
      allergenNote: "Contiene gluten y lácteos.",
    },
  },
  {
    slug: "avila-burger",
    name: "Ávila Burger",
    zone: "las-mercedes",
    address: "Calle Londres, entre Calle Caroní y Calle Nueva York, Las Mercedes, Caracas",
    lat: 10.483,
    lng: -66.8605,
    categories: [StoreCategory.RESTAURANT],
    acceptsUsdCash: true,
    pickupInstructions: "Indica tu código al personal de caja.",
    bag: {
      title: "Hamburguesa y papas",
      description: "Hamburguesas y acompañantes preparados que no salieron en el servicio.",
      category: StoreCategory.RESTAURANT,
      price: 5,
      value: 12,
      qty: 4,
      days: EVERY_DAY,
      start: "21:30",
      end: "22:30",
      photo: "/imgs/bags/burger.jpeg",
      allergenNote: "Contiene gluten, lácteos y ajonjolí.",
    },
  },
  {
    slug: "shoga",
    name: "Shoga",
    zone: "las-mercedes",
    address: "Av. Principal de Las Mercedes, C.C. Tolón, Caracas",
    lat: 10.4795,
    lng: -66.86,
    categories: [StoreCategory.RESTAURANT],
    acceptsUsdCash: false,
    pickupInstructions: "Retira en la barra de sushi.",
    bag: {
      title: "Rolls del día",
      description: "Rolls y piezas de sushi preparados hoy.",
      category: StoreCategory.RESTAURANT,
      price: 6,
      value: 14,
      qty: 3,
      days: MON_SAT,
      start: "21:00",
      end: "22:00",
      photo: "/imgs/bags/sushi.jpeg",
      allergenNote: "Contiene pescado, crustáceos, soya y ajonjolí.",
    },
  },
  {
    slug: "fugu-las-mercedes",
    name: "Fugu",
    zone: "las-mercedes",
    address: "Calle La Trinidad, Edif. Canaima, Las Mercedes, Caracas",
    lat: 10.4815,
    lng: -66.864,
    categories: [StoreCategory.RESTAURANT],
    acceptsUsdCash: false,
    pickupInstructions: "Muestra tu código en la entrada.",
    bag: {
      title: "Sushi sorpresa",
      description: "Selección de rolls y nigiris del día.",
      category: StoreCategory.RESTAURANT,
      price: 6.5,
      value: 15,
      qty: 3,
      days: MON_SAT,
      start: "21:30",
      end: "22:30",
      photo: "/imgs/bags/sushi.jpeg",
      allergenNote: "Contiene pescado, crustáceos, soya y ajonjolí.",
    },
  },
];

async function main() {
  const now = new Date();
  const today = caracasDateKey(now);
  const weekday = caracasWeekday(now);

  // ── zones ──
  const zoneIds = {} as Record<ZoneSlug, string>;
  for (const z of ZONES) {
    const zone = await db.zone.upsert({
      where: { city_slug: { city: "Caracas", slug: z.slug } },
      update: { name: z.name, centerLat: z.centerLat, centerLng: z.centerLng, sortOrder: z.sortOrder, active: true },
      create: { city: "Caracas", ...z },
    });
    zoneIds[z.slug] = zone.id;
  }

  // ── merchants, stores, templates, today's drops ──
  let drops = 0;
  for (const m of MERCHANTS) {
    if (m.bag.value < 2 * m.bag.price) throw new Error(`${m.slug}: value must be ≥ 2 × price`);

    const merchant = await db.merchant.upsert({
      where: { slug: m.slug },
      update: { tradeName: m.name, legalName: m.name, isDemo: true },
      create: {
        slug: m.slug,
        tradeName: m.name,
        legalName: m.name,
        rif: PLACEHOLDER_RIF,
        status: "ACTIVE",
        approvedAt: now,
        isDemo: true,
        reviewNote: "Datos de demostración (seed). No es un comercio aliado.",
        features: { usdCash: m.acceptsUsdCash, zelle: false },
      },
    });

    const store = await db.store.upsert({
      where: { slug: m.slug },
      update: {
        name: m.name,
        address: m.address,
        lat: m.lat,
        lng: m.lng,
        zoneId: zoneIds[m.zone],
        categories: m.categories,
        acceptsUsdCash: m.acceptsUsdCash,
        pickupInstructions: m.pickupInstructions,
        photoUrl: m.bag.photo,
      },
      create: {
        slug: m.slug,
        merchantId: merchant.id,
        zoneId: zoneIds[m.zone],
        name: m.name,
        address: m.address,
        lat: m.lat,
        lng: m.lng,
        categories: m.categories,
        acceptsUsdCash: m.acceptsUsdCash,
        pickupInstructions: m.pickupInstructions,
        photoUrl: m.bag.photo,
      },
    });

    const b = m.bag;
    const templateData = {
      title: b.title,
      description: b.description,
      category: b.category,
      priceUsd: b.price,
      estimatedValueUsd: b.value,
      defaultDailyQty: b.qty,
      daysOfWeek: b.days,
      pickupStart: b.start,
      pickupEnd: b.end,
      dietaryTags: b.dietary ?? [],
      allergenNote: b.allergenNote ?? null,
      photoUrl: b.photo,
      active: true,
    };
    const existing = await db.bagTemplate.findFirst({ where: { storeId: store.id, title: b.title } });
    const template = existing
      ? await db.bagTemplate.update({ where: { id: existing.id }, data: templateData })
      : await db.bagTemplate.create({ data: { storeId: store.id, ...templateData } });

    if (!b.days.includes(weekday)) continue;

    const pickupStartAt = caracasDateTime(today, b.start);
    const pickupEndAt = caracasDateTime(today, b.end);
    const status: DropStatus = now >= pickupEndAt ? DropStatus.CLOSED : DropStatus.LIVE;
    // Snapshot of the template (D5). Counts start at 0: there are no orders in the seed.
    const snapshot = {
      title: b.title,
      description: b.description,
      category: b.category,
      priceUsd: b.price,
      estimatedValueUsd: b.value,
      dietaryTags: b.dietary ?? [],
      allergenNote: b.allergenNote ?? null,
      photoUrl: b.photo,
      pickupStartAt,
      pickupEndAt,
      quantity: b.qty,
      status,
    };
    await db.bagDrop.upsert({
      where: { templateId_date: { templateId: template.id, date: new Date(`${today}T00:00:00Z`) } },
      update: snapshot,
      create: { templateId: template.id, storeId: store.id, date: new Date(`${today}T00:00:00Z`), ...snapshot },
    });
    drops++;
  }

  // ── exchange rate: an explicit, non-official example value (the BCV fetcher arrives later) ──
  const rateDate = new Date(`${today}T00:00:00Z`);
  const hasRate = await db.exchangeRate.findFirst({ where: { effectiveDate: rateDate } });
  if (!hasRate) {
    await db.exchangeRate.create({
      data: {
        effectiveDate: rateDate,
        source: RateSource.MANUAL,
        usdToVes: 300,
        note: "Tasa de ejemplo para desarrollo, no oficial. Reemplazar por la del BCV.",
      },
    });
  }

  console.log(`Seeded ${ZONES.length} zones, ${MERCHANTS.length} demo merchants/stores/templates, ${drops} drops for ${today}.`);

  // ── dev only: `pnpm db:seed -- --link-users` makes every existing user OWNER of the demo merchants,
  //    so the merchant console can be explored with real data. Never in production. ──
  if (process.argv.includes("--link-users")) {
    if (process.env.NODE_ENV === "production") throw new Error("--link-users is dev-only");
    const users = await db.user.findMany({ select: { id: true } });
    const demo = await db.merchant.findMany({ where: { isDemo: true }, select: { id: true } });
    for (const u of users) {
      for (const m of demo) {
        await db.membership.upsert({
          where: { userId_merchantId: { userId: u.id, merchantId: m.id } },
          update: {},
          create: { userId: u.id, merchantId: m.id, role: MerchantRole.OWNER },
        });
      }
    }
    console.log(`Linked ${users.length} user(s) as OWNER of ${demo.length} demo merchants.`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
