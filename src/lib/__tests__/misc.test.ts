import { describe, expect, it } from "vitest";
import { readFeatures } from "@/lib/features";
import { pageList, readPaging } from "@/lib/pagination";
import { safeNextPath } from "@/lib/redirects";
import { slugify } from "@/lib/utils";
import { isActive } from "@/config/nav";

describe("features", () => {
  it("fills defaults: payment methods off, the rest on", () => {
    expect(readFeatures(null)).toEqual({ zelle: false, usdCash: false, extraDrops: true });
    expect(readFeatures({ zelle: true, extraDrops: false })).toEqual({ zelle: true, usdCash: false, extraDrops: false });
    expect(readFeatures("garbage")).toEqual({ zelle: false, usdCash: false, extraDrops: true });
  });
});

describe("pagination", () => {
  it("shows first, last and neighbours with gaps", () => {
    expect(pageList(5, 33)).toEqual([1, "…", 4, 5, 6, "…", 33]);
    expect(pageList(1, 1)).toEqual([1]);
    expect(pageList(2, 3)).toEqual([1, 2, 3]);
  });

  it("clamps page and size", () => {
    expect(readPaging({})).toEqual({ page: 1, size: 25, skip: 0, take: 25 });
    expect(readPaging({ page: "-3", size: "9999" })).toEqual({ page: 1, size: 500, skip: 0, take: 500 });
    expect(readPaging({ page: "3", size: "30" })).toEqual({ page: 3, size: 50, skip: 100, take: 50 });
    expect(readPaging({ page: "abc", size: "abc" }).page).toBe(1);
  });
});

describe("safeNextPath", () => {
  it("allows same-site paths only", () => {
    expect(safeNextPath("/es/pedidos/ABCD-1234")).toBe("/es/pedidos/ABCD-1234");
    for (const bad of ["https://evil.com", "//evil.com", "/\\evil.com", "es/pedidos", "/es\n/x", "", undefined]) {
      expect(safeNextPath(bad)).toBeNull();
    }
  });
});

describe("slugify", () => {
  it("strips accents and symbols", () => {
    expect(slugify("Panadería Los Andes, C.A.")).toBe("panaderia-los-andes-c-a");
    expect(slugify("  ¡Café ñandú!  ")).toBe("cafe-nandu");
  });
});

describe("nav isActive", () => {
  const hrefs = ["", "/pagos", "/pedidos"];
  it("marks the most specific item only", () => {
    expect(isActive("/m/x", "/m/x", "", hrefs)).toBe(true);
    expect(isActive("/m/x/pedidos", "/m/x", "", hrefs)).toBe(false);
    expect(isActive("/m/x/pedidos/AB12", "/m/x", "/pedidos", hrefs)).toBe(true);
    expect(isActive("/m/x/pedidosfoo", "/m/x", "/pedidos", hrefs)).toBe(false);
  });
});
