import { describe, expect, it } from "vitest";
import { caracasDateKey, caracasDateTime, caracasWeekday, formatCaracas } from "@/lib/time";

describe("time (America/Caracas, UTC−4)", () => {
  it("uses the Caracas date, not UTC, late at night", () => {
    // 02:30 UTC on the 16th is still 22:30 on the 15th in Caracas
    const at = new Date("2026-12-16T02:30:00Z");
    expect(caracasDateKey(at)).toBe("2026-12-15");
    expect(caracasWeekday(at)).toBe(2); // Tuesday
  });

  it("builds absolute instants from Caracas wall-clock times", () => {
    expect(caracasDateTime("2026-12-15", "18:30").toISOString()).toBe("2026-12-15T22:30:00.000Z");
    expect(caracasDateTime("2026-12-15", "21:00").toISOString()).toBe("2026-12-16T01:00:00.000Z");
  });

  it("formats in Caracas time", () => {
    expect(formatCaracas(new Date("2026-12-15T22:30:00Z"), "HH:mm")).toBe("18:30");
  });

  it("rejects malformed input", () => {
    expect(() => caracasDateTime("15/12/2026", "18:30")).toThrow();
    expect(() => caracasDateTime("2026-12-15", "24:00")).toThrow();
    expect(() => caracasDateTime("2026-12-15", "7:30")).toThrow();
  });
});
