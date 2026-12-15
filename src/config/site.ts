// Brand name lives here (colours in globals.css).
export const siteConfig = {
  name: "Sobrify",
  description: "Bolsas sorpresa con la comida que sobra hoy en panaderías, cafés y restaurantes de Caracas.",
  url: process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000",
} as const;
