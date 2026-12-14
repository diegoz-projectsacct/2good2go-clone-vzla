// {{BRAND}} placeholder: change `name` (and the brand colours in globals.css) once decided.
export const siteConfig = {
  name: "{{BRAND}}",
  description: "Bolsas sorpresa con la comida que sobra hoy en panaderías, cafés y restaurantes de Caracas.",
  url: process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000",
} as const;
