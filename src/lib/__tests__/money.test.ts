import { describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";
import { formatPrice, formatUsd, formatVes, usdToVes } from "@/lib/money";

describe("money", () => {
  it("converts USD to VES with half-up rounding to 2 decimals", () => {
    expect(usdToVes("3.50", "300").toFixed(2)).toBe("1050.00");
    expect(usdToVes("1", "36.125").toFixed(2)).toBe("36.13"); // half-up
    expect(usdToVes(new Prisma.Decimal("0.1"), "0.2").toFixed(2)).toBe("0.02"); // no float drift
  });

  it("formats USD and VES in es-VE style", () => {
    expect(formatUsd("3.5")).toBe("$3,50");
    expect(formatUsd(5)).toBe("$5,00");
    expect(formatVes("1234.56")).toBe("Bs. 1.234,56");
    expect(formatVes("1234567.891")).toBe("Bs. 1.234.567,89");
    expect(formatVes("0")).toBe("Bs. 0,00");
  });

  it("formats a price with and without a rate", () => {
    expect(formatPrice("3.50", "300")).toBe("$3,50 · Bs. 1.050,00");
    expect(formatPrice("3.50", null)).toBe("$3,50");
  });
});
