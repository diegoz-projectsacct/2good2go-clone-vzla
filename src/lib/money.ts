// Money is always a Prisma Decimal (decimal.js): never a float. Formatting is done by hand in the
// es-VE style ("1.234,56") because Intl's VES symbol and separators differ between runtimes.
import { Prisma } from "@prisma/client";

export type Money = Prisma.Decimal | number | string;

const toDecimal = (v: Money) => (v instanceof Prisma.Decimal ? v : new Prisma.Decimal(v));

/** USD → VES at a rate, rounded half-up to 2 decimals. */
export function usdToVes(usd: Money, rate: Money): Prisma.Decimal {
  return toDecimal(usd).mul(toDecimal(rate)).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP);
}

/** "1.234,56" */
function groupEsVe(v: Money): string {
  const fixed = toDecimal(v).toDecimalPlaces(2, Prisma.Decimal.ROUND_HALF_UP).toFixed(2);
  const negative = fixed.startsWith("-");
  const [int = "0", dec = "00"] = fixed.replace("-", "").split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${negative ? "-" : ""}${grouped},${dec}`;
}

/** "$3,50" */
export function formatUsd(v: Money): string {
  return `$${groupEsVe(v)}`;
}

/** "Bs. 1.234,56" */
export function formatVes(v: Money): string {
  return `Bs. ${groupEsVe(v)}`;
}

/** "$3,50 · Bs. 1.050,00", or just USD when there is no rate yet. */
export function formatPrice(usd: Money, rate?: Money | null): string {
  return rate == null ? formatUsd(usd) : `${formatUsd(usd)} · ${formatVes(usdToVes(usd, rate))}`;
}
